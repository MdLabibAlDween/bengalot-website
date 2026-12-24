"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { get, run } from "@/lib/db";
import { saveUpload, deleteUpload } from "@/lib/uploads";
import {
  STAGES, createFinalInvoice, ensureProposalToken, getProject, setStage, startSubscription, type Stage,
} from "@/lib/workflow";
import { getInvoice } from "@/lib/invoices";
import { today } from "@/lib/format";
import { emailDesignsReady, emailInvoice, emailStage } from "@/lib/notify";
import { runJobs } from "@/lib/jobs";

export type WfState = { ok?: boolean; error?: string; msg?: string } | null;

const s = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const cents = (v: string) => Math.round(Number(v.replace(/[^0-9.]/g, "")) * 100) || 0;

async function audit(email: string, action: string) {
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", email, action);
}
const refresh = (id: number) => {
  revalidatePath(`/admin/projects/${id}`);
  revalidatePath("/admin/projects");
};

/* ---------- 1. Free designs ---------- */
export async function addDesign(_: WfState, fd: FormData): Promise<WfState> {
  const me = await requireStaff(["admin", "staff"]);
  const projectId = Number(fd.get("project_id"));
  const title = s(fd, "title", 120) || "Design option";
  const note = s(fd, "note", 1000) || null;
  const url = s(fd, "url", 500);
  const file = fd.get("file");
  try {
    if (file instanceof File && file.size > 0) {
      const up = await saveUpload(file);
      run("INSERT INTO project_designs (project_id, title, kind, file_path, mime, note) VALUES (?,?,?,?,?,?)", projectId, title, up.kind, up.fileName, up.mime, note);
    } else if (/^https?:\/\/\S+$/i.test(url)) {
      run("INSERT INTO project_designs (project_id, title, kind, url, note) VALUES (?,?,?,?,?)", projectId, title, "link", url, note);
    } else {
      return { error: "Upload an image/PDF or paste a demo link (https://…)." };
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Upload failed." };
  }
  await audit(me.email, `Added design "${title}" to project #${projectId}`);
  refresh(projectId);
  return { ok: true, msg: "Design added." };
}

export async function removeDesign(fd: FormData) {
  const me = await requireStaff(["admin", "staff"]);
  const id = Number(fd.get("id"));
  const d = get<{ project_id: number; file_path: string | null; title: string }>("SELECT project_id, file_path, title FROM project_designs WHERE id = ?", id);
  if (!d) return;
  run("DELETE FROM project_designs WHERE id = ?", id);
  run("UPDATE projects SET chosen_design_id = NULL WHERE chosen_design_id = ?", id);
  deleteUpload(d.file_path);
  await audit(me.email, `Removed design "${d.title}"`);
  refresh(d.project_id);
}

export async function createShareLink(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = Number(fd.get("project_id"));
  ensureProposalToken(id);
  await emailDesignsReady(id);
  refresh(id);
}

/** Staff records the client's choice (e.g. when the client picked on WhatsApp). */
export async function recordChoice(fd: FormData) {
  const me = await requireStaff(["admin", "staff"]);
  const id = Number(fd.get("project_id"));
  const designId = Number(fd.get("design_id")) || null;
  run("UPDATE projects SET chosen_design_id = ?, customization = COALESCE(NULLIF(?, ''), customization), decided_at = COALESCE(decided_at, datetime('now')) WHERE id = ?", designId, s(fd, "customization", 4000), id);
  const p = getProject(id);
  if (p && p.stage === "design") setStage(id, "decision");
  await audit(me.email, `Recorded client's design choice on project #${id}`);
  refresh(id);
}

/* ---------- 3. Price + start building (no advance payment) ---------- */
export async function saveQuote(_: WfState, fd: FormData): Promise<WfState> {
  const me = await requireStaff(["admin", "finance", "staff"]);
  const id = Number(fd.get("project_id"));
  const amount = cents(s(fd, "quote"));
  const currency = ["BDT", "USD", "EUR", "GBP"].includes(s(fd, "currency")) ? s(fd, "currency") : "BDT";
  const start = fd.get("start") === "1";
  if (!amount) return { error: "Enter the agreed project price." };
  const p = getProject(id);
  if (!p) return { error: "Project not found." };
  if (p.final_invoice_id && (p.quote_cents !== amount || p.currency !== currency)) {
    const bill = get<{ status: string }>("SELECT status FROM invoices WHERE id = ?", p.final_invoice_id);
    if (bill && bill.status !== "void") return { error: "The bill is already sent. Void it first (Invoices) to change the price." };
  }
  const starting = start && ["design", "decision"].includes(p.stage);
  if (starting && !p.decided_at) return { error: "The client has to confirm a demo first. Record their choice in step 2." };
  run("UPDATE projects SET quote_cents = ?, currency = ?, budget_cents = ? WHERE id = ?", amount, currency, amount, id);
  await audit(me.email, `Set price on project #${id}: ${currency} ${(amount / 100).toFixed(2)}`);
  if (starting) {
    setStage(id, "building");
    await emailStage(id, "building");
  } else if (p.stage === "design") setStage(id, "decision");
  refresh(id);
  return { ok: true, msg: starting ? "Price saved. The project is now in Building." : "Price saved." };
}

/* ---------- 4. Build + tutorial video as proof ---------- */
export async function sendProof(_: WfState, fd: FormData): Promise<WfState> {
  const me = await requireStaff(["admin", "staff"]);
  const id = Number(fd.get("project_id"));
  const video = s(fd, "proof_video_url", 500);
  const url = s(fd, "preview_url", 500);
  const link = /^https?:\/\/\S+$/i;
  if (!link.test(video)) return { error: "Paste the tutorial video link (https://…)." };
  if (url && !link.test(url)) return { error: "The live link must start with https://" };
  const p = getProject(id);
  if (!p) return { error: "Project not found." };
  if (["design", "decision"].includes(p.stage)) return { error: "Enter the agreed price and start building first (step 3)." };
  run("UPDATE projects SET proof_video_url = ?, preview_url = ? WHERE id = ?", video, url || null, id);
  if (p.stage === "building") {
    setStage(id, "preview");
    await emailStage(id, "preview");
  }
  await audit(me.email, `Sent the tutorial video for project #${id}`);
  refresh(id);
  return { ok: true, msg: "Saved. The client can watch the video in their portal and by email." };
}

/* ---------- 6. Final bill ---------- */
export async function sendFinalInvoice(fd: FormData) {
  const me = await requireStaff(["admin", "finance"]);
  const id = Number(fd.get("project_id"));
  const p = getProject(id);
  if (!p) return;
  const adv = p.advance_invoice_id ? getInvoice(p.advance_invoice_id) : null;
  const advancePaid = adv && adv.status !== "void" ? adv.paid : 0;
  const remaining = Math.max(0, (p.quote_cents ?? 0) - advancePaid);
  if (remaining <= 0) {
    // Old projects that already paid everything: nothing left to bill, just hand over.
    if (p.stage === "preview") {
      setStage(id, "delivered");
      await audit(me.email, `Marked project #${id} delivered — already fully paid`);
      refresh(id);
    }
    return;
  }
  // The client only gets a bill after the tutorial video that proves the software is built.
  if (!p.proof_video_url || !["preview", "final", "delivered"].includes(p.stage)) return;
  await emailInvoice(createFinalInvoice(id));
  await audit(me.email, `Sent final invoice for project #${id}`);
  refresh(id);
}

/** Hand over an old project that is already fully paid (video stage only). */
export async function markDelivered(fd: FormData) {
  const me = await requireStaff(["admin", "staff"]);
  const id = Number(fd.get("project_id"));
  const p = getProject(id);
  if (!p || p.stage !== "preview" || !p.quote_cents) return;
  const adv = p.advance_invoice_id ? getInvoice(p.advance_invoice_id) : null;
  const advancePaid = adv && adv.status !== "void" ? adv.paid : 0;
  if ((p.quote_cents ?? 0) - advancePaid > 0) return; // money is still owed — send a final invoice instead
  setStage(id, "delivered");
  await audit(me.email, `Marked project #${id} delivered`);
  refresh(id);
}

export async function setLiveUrl(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = Number(fd.get("project_id"));
  const url = s(fd, "live_url", 500);
  run("UPDATE projects SET live_url = ? WHERE id = ?", /^https?:\/\//i.test(url) ? url : null, id);
  refresh(id);
}

/** Manual override, e.g. to move a project back a step. */
export async function overrideStage(fd: FormData) {
  const me = await requireStaff(["admin"]);
  const id = Number(fd.get("project_id"));
  const stage = s(fd, "stage") as Stage;
  if (!STAGES.includes(stage)) return;
  setStage(id, stage);
  await audit(me.email, `Moved project #${id} to stage "${stage}" (manual)`);
  refresh(id);
}

/* ---------- 7. Hosting & management plan ---------- */
export async function startHostingPlan(_: WfState, fd: FormData): Promise<WfState> {
  const me = await requireStaff(["admin", "finance"]);
  const id = Number(fd.get("project_id"));
  const p = getProject(id);
  if (!p) return { error: "Project not found." };
  const amount = cents(s(fd, "amount"));
  if (!amount) return { error: "Enter the monthly amount." };
  const existing = get("SELECT id FROM subscriptions WHERE project_id = ? AND status != 'cancelled'", id);
  if (existing) return { error: "This project already has an active plan (see Subscriptions)." };
  const currency = ["BDT", "USD", "EUR", "GBP"].includes(s(fd, "currency")) ? s(fd, "currency") : p.currency;
  startSubscription({
    clientId: p.client_id,
    projectId: id,
    name: s(fd, "name", 120) || `Hosting & management — ${p.name}`,
    amountCents: amount,
    currency,
    percent: null,
    startDate: s(fd, "start_date") || today(),
    notes: s(fd, "notes", 1000) || null,
  });
  await runJobs(); // creates + emails the first monthly invoice if it's due today
  await audit(me.email, `Started hosting plan for project #${id}: ${currency} ${(amount / 100).toFixed(2)}/month`);
  refresh(id);
  revalidatePath("/admin/subscriptions");
  return { ok: true, msg: "Monthly plan started. The first invoice has been created." };
}
