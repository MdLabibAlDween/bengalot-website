"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { get, run } from "@/lib/db";
import { requireClient } from "@/lib/auth";
import { getInvoice } from "@/lib/invoices";
import { createPayment, toBdt, zinipayEnabled, ZiniPayError } from "@/lib/zinipay";
import { getSessionByRef, newRef, recordGatewayPayment } from "@/lib/payments";
import { afterPayment } from "@/lib/jobs";
import { addTicketMessage, isCategory, TICKET_PRIORITIES } from "@/lib/tickets";

/** Client approves the temporary live preview → final bill is created and emailed. */
export async function approvePreview(fd: FormData) {
  const s = await requireClient();
  const id = Number(fd.get("project_id"));
  const p = get<{ id: number; client_id: number; name: string; stage: string; preview_url: string | null }>("SELECT id, client_id, name, stage, preview_url FROM projects WHERE id = ?", id);
  if (!p || p.client_id !== s.clientId || p.stage !== "preview" || !p.preview_url) return;
  run("UPDATE projects SET client_approved_at = datetime('now') WHERE id = ?", id);
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", s.email, `Client approved the final project "${p.name}"`);
  const project = get<{ quote_cents: number | null; advance_invoice_id: number | null }>("SELECT quote_cents, advance_invoice_id FROM projects WHERE id = ?", id);
  const advance = project?.advance_invoice_id ? getInvoice(project.advance_invoice_id) : null;
  const advancePaid = advance && advance.status !== "void" ? advance.paid : 0;
  const remaining = Math.max(0, (project?.quote_cents ?? 0) - advancePaid);
  const { createFinalInvoice, setStage } = await import("@/lib/workflow");
  const { emailInvoice, emailStage, notifyStaff } = await import("@/lib/notify");
  if (project?.quote_cents && remaining === 0) {
    setStage(id, "delivered");
    await emailStage(id, "delivered");
    await notifyStaff(
      `Client approved: ${p.name}`,
      "The client approved the live preview. The advance covered the full quote, so no final invoice was needed and the project was marked Delivered.",
      `/admin/projects/${id}`,
    );
    revalidatePath("/portal", "layout");
    redirect("/portal/projects");
  }
  const invId = createFinalInvoice(id);
  await emailInvoice(invId);
  await notifyStaff(`Client approved: ${p.name}`, "The client approved the live preview. The final invoice was created and emailed automatically.", `/admin/projects/${id}`);
  revalidatePath("/portal", "layout");
  redirect(`/portal/invoices/${invId}`);
}

export async function createTicket(_: { ok?: boolean; error?: string } | null, fd: FormData): Promise<{ ok?: boolean; error?: string }> {
  const s = await requireClient();
  const subject = String(fd.get("subject") ?? "").trim().slice(0, 200);
  const message = String(fd.get("message") ?? "").trim().slice(0, 4000);
  const priority = (TICKET_PRIORITIES as readonly string[]).includes(String(fd.get("priority"))) ? String(fd.get("priority")) : "normal";
  const category = isCategory(String(fd.get("category"))) ? String(fd.get("category")) : "question";
  const projectId = Number(fd.get("project_id")) || null;
  if (!subject || message.length < 5) return { error: "Add a subject and a short description." };
  // a related project must belong to this client
  if (projectId && !get("SELECT id FROM projects WHERE id = ? AND client_id = ?", projectId, s.clientId)) return { error: "Pick one of your projects." };
  const id = Number(
    run("INSERT INTO tickets (client_id, subject, message, priority, category, project_id, updated_at) VALUES (?,?,?,?,?,?, datetime('now'))", s.clientId, subject, message, priority, category, projectId).lastInsertRowid,
  );
  await addTicketMessage(id, "client", s.name, message);
  revalidatePath("/portal/support");
  redirect(`/portal/support/${id}`);
}

/** Load a ticket only if it belongs to the signed-in client. */
async function ownTicket(fd: FormData) {
  const s = await requireClient();
  const id = Number(fd.get("ticket_id"));
  const t = get<{ id: number; status: string }>("SELECT id, status FROM tickets WHERE id = ? AND client_id = ?", id, s.clientId);
  return { s, t };
}

export async function replyToTicket(_: { ok?: boolean; error?: string } | null, fd: FormData): Promise<{ ok?: boolean; error?: string }> {
  const { s, t } = await ownTicket(fd);
  if (!t) return { error: "Ticket not found." };
  const body = String(fd.get("body") ?? "").trim().slice(0, 4000);
  if (!body) return { error: "Write a message first." };
  await addTicketMessage(t.id, "client", s.name, body);
  revalidatePath(`/portal/support/${t.id}`);
  revalidatePath("/portal/support");
  return { ok: true };
}

/** Client marks their ticket resolved, or reopens it. */
export async function setOwnTicketStatus(fd: FormData) {
  const { t } = await ownTicket(fd);
  if (!t) return;
  const to = String(fd.get("status"));
  if (to === "resolved" && t.status !== "closed") run("UPDATE tickets SET status = 'resolved', updated_at = datetime('now') WHERE id = ?", t.id);
  if (to === "open" && ["resolved", "closed"].includes(t.status)) run("UPDATE tickets SET status = 'open', updated_at = datetime('now') WHERE id = ?", t.id);
  revalidatePath(`/portal/support/${t.id}`);
  revalidatePath("/portal/support");
}

async function siteOrigin() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Start a ZiniPay payment for the full balance of an invoice.
 * With ZINIPAY_API_KEY set, the client is redirected to ZiniPay's hosted page (bKash, Nagad,
 * Rocket, cards …) and the payment is recorded only after ZiniPay's verify API confirms it.
 * Without a key the app runs in test mode and marks the payment as paid immediately.
 */
export async function payWithZiniPay(_: { error?: string } | null, fd: FormData): Promise<{ error?: string } | null> {
  const s = await requireClient();
  const id = Number(fd.get("invoice_id"));
  const inv = getInvoice(id);
  if (!inv || inv.client_id !== s.clientId || inv.status === "draft" || inv.status === "void") return { error: "Invoice not found." };
  if (inv.balance <= 0) return { error: "This invoice is already paid." };

  let amountBdt: number;
  try {
    amountBdt = toBdt(inv.balance, inv.currency);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Currency not supported." };
  }

  const ref = newRef();
  run(
    "INSERT INTO gateway_sessions (ref, invoice_id, gateway, amount_cents, amount_bdt) VALUES (?,?,?,?,?)",
    ref, id, "ZiniPay", inv.balance, amountBdt,
  );

  if (!zinipayEnabled()) {
    if (process.env.NODE_ENV === "production" || process.env.PAYMENT_TEST_MODE !== "true") {
      run("UPDATE gateway_sessions SET status = 'failed' WHERE ref = ?", ref);
      return { error: "ZiniPay is not configured. Please contact support for another payment method." };
    }
    // Explicit development-only test mode.
    const sess = getSessionByRef(ref)!;
    recordGatewayPayment(sess, "ZiniPay (test mode)", `TEST-${ref.slice(0, 10).toUpperCase()}`);
    await afterPayment(id, sess.amount_cents);
    revalidatePath("/portal", "layout");
    redirect(`/portal/invoices/${id}?payment=paid`);
  }

  const origin = await siteOrigin();
  let paymentUrl: string;
  try {
    const client = get<{ contact_name: string; email: string }>("SELECT contact_name, email FROM clients WHERE id = ?", s.clientId);
    const r = await createPayment({
      amountBdt,
      name: client?.contact_name ?? s.name,
      email: client?.email ?? s.email,
      metadata: { ref, invoice: inv.number },
      redirectUrl: `${origin}/api/payments/zinipay/return?ref=${ref}`,
      cancelUrl: `${origin}/portal/invoices/${id}?payment=cancelled`,
      webhookUrl: `${origin}/api/payments/zinipay/webhook?ref=${ref}`,
    });
    run("UPDATE gateway_sessions SET gateway_invoice_id = ?, payment_url = ? WHERE ref = ?", r.ziniInvoiceId, r.paymentUrl, ref);
    paymentUrl = r.paymentUrl;
  } catch (e) {
    run("UPDATE gateway_sessions SET status = 'failed' WHERE ref = ?", ref);
    return { error: e instanceof ZiniPayError ? e.message : "Could not start the payment. Please try again." };
  }
  redirect(paymentUrl);
}
