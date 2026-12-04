import "server-only";
import { randomBytes } from "node:crypto";
import { all, get, run, tx } from "./db";
import { getInvoice, nextInvoiceNumber } from "./invoices";
import { addDays, today } from "./format";

/**
 * Bengalot project pipeline
 *  design   → free design samples shared with the client (no payment)
 *  decision → client picked a design + customization; agree the quote on WhatsApp
 *  advance  → 10% advance invoice sent (default 10%, editable per project)
 *  building → advance paid, final project in progress
 *  preview  → temporary live preview shared, waiting for client approval
 *  final    → final invoice (remaining amount) sent
 *  delivered→ final bill paid, project handed over (optionally hosted with a monthly plan)
 */
export const STAGES = ["design", "decision", "advance", "building", "preview", "final", "delivered"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_INFO: Record<Stage, { label: string; client: string; staff: string }> = {
  design: { label: "Free designs", client: "We're preparing free design samples for you — no payment needed.", staff: "Upload 2–3 free design samples or demo links, then send the proposal link on WhatsApp." },
  decision: { label: "Client's choice", client: "Thanks for choosing your design! We'll send your quote on WhatsApp.", staff: "Client picked a design. Agree the final price on WhatsApp, then enter the quote and send the advance invoice." },
  advance: { label: "Advance", client: "Pay the advance to start building your final project.", staff: "Waiting for the advance payment. The project moves to Building automatically once it's paid." },
  building: { label: "Building", client: "We're building your final project.", staff: "Build the project. When it's ready, add the temporary live preview link." },
  preview: { label: "Live preview", client: "Your project is temporarily live — review it and approve when you're happy.", staff: "Client is reviewing the preview. After approval, send the final invoice." },
  final: { label: "Final bill", client: "Pay the final bill to receive your project.", staff: "Waiting for the final payment. The project is marked delivered automatically once it's paid." },
  delivered: { label: "Delivered", client: "Your project is delivered. 🎉", staff: "Delivered. Offer hosting & management (monthly plan) if the client wants it." },
};

export type ProjectRow = {
  id: number;
  client_id: number;
  name: string;
  service: string;
  status: string;
  progress: number;
  stage: Stage;
  quote_cents: number | null;
  currency: string;
  advance_percent: number;
  proposal_token: string | null;
  chosen_design_id: number | null;
  customization: string | null;
  decided_at: string | null;
  preview_url: string | null;
  live_url: string | null;
  client_approved_at: string | null;
  advance_invoice_id: number | null;
  final_invoice_id: number | null;
};

export type Design = { id: number; project_id: number; title: string; kind: "image" | "pdf" | "link"; file_path: string | null; mime: string | null; url: string | null; note: string | null; created_at: string };

export const getProject = (id: number) => get<ProjectRow>("SELECT * FROM projects WHERE id = ?", id);
export const getDesigns = (projectId: number) => all<Design>("SELECT * FROM project_designs WHERE project_id = ? ORDER BY id", projectId);

export function setStage(projectId: number, stage: Stage) {
  const status = stage === "delivered" ? "completed" : stage === "preview" ? "review" : stage === "design" || stage === "decision" || stage === "advance" ? "planning" : "in_progress";
  run("UPDATE projects SET stage = ?, status = ?, progress = MAX(progress, ?) WHERE id = ?", stage, status, Math.round((STAGES.indexOf(stage) / (STAGES.length - 1)) * 100), projectId);
}

export function ensureProposalToken(projectId: number) {
  const p = getProject(projectId);
  if (!p) throw new Error("Project not found");
  if (p.proposal_token) return p.proposal_token;
  const token = randomBytes(18).toString("base64url");
  run("UPDATE projects SET proposal_token = ? WHERE id = ?", token, projectId);
  return token;
}

/* ---------------- invoices ---------------- */

type NewInvoice = {
  clientId: number;
  projectId?: number | null;
  kind: "advance" | "final" | "subscription" | "other";
  currency: string;
  items: { description: string; quantity: number; unit_cents: number }[];
  dueInDays: number;
  notes?: string | null;
  subscriptionId?: number | null;
  period?: string | null;
  issueDate?: string;
};

export function createInvoice(n: NewInvoice) {
  const issue = n.issueDate ?? today();
  const id = Number(
    run(
      `INSERT INTO invoices (number, client_id, project_id, issue_date, due_date, status, currency, tax_rate, discount_cents, notes, kind, subscription_id, period)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      nextInvoiceNumber(), n.clientId, n.projectId ?? null, issue, addDays(issue, n.dueInDays), "sent", n.currency, 0, 0, n.notes ?? null, n.kind, n.subscriptionId ?? null, n.period ?? null,
    ).lastInsertRowid,
  );
  for (const it of n.items) run("INSERT INTO invoice_items (invoice_id, description, quantity, unit_cents) VALUES (?,?,?,?)", id, it.description, it.quantity, it.unit_cents);
  return id;
}

/** Advance invoice (default 10% of the agreed quote). Moves the project to "advance". */
export function createAdvanceInvoice(projectId: number) {
  return tx(() => {
    const p = getProject(projectId);
    if (!p) throw new Error("Project not found");
    if (!p.quote_cents) throw new Error("Enter the agreed quote first.");
    if (p.advance_invoice_id) {
      const existing = getInvoice(p.advance_invoice_id);
      if (existing && existing.status !== "void") return p.advance_invoice_id;
    }
    const amount = Math.round((p.quote_cents * p.advance_percent) / 100);
    const id = createInvoice({
      clientId: p.client_id,
      projectId,
      kind: "advance",
      currency: p.currency,
      dueInDays: 3,
      items: [{ description: `${p.name} — ${p.advance_percent}% advance to start the final project`, quantity: 1, unit_cents: amount }],
      notes: `Advance payment (${p.advance_percent}%) on the agreed project price. The remaining amount is billed after you approve the final project.`,
    });
    run("UPDATE projects SET advance_invoice_id = ? WHERE id = ?", id, projectId);
    setStage(projectId, "advance");
    return id;
  });
}

/** Final invoice = agreed quote minus the advance. Moves the project to "final". */
export function createFinalInvoice(projectId: number) {
  return tx(() => {
    const p = getProject(projectId);
    if (!p) throw new Error("Project not found");
    if (!p.quote_cents) throw new Error("No agreed quote on this project.");
    if (p.final_invoice_id) {
      const existing = getInvoice(p.final_invoice_id);
      if (existing && existing.status !== "void") return p.final_invoice_id;
    }
    const adv = p.advance_invoice_id ? getInvoice(p.advance_invoice_id) : null;
    const advancePaid = adv && adv.status !== "void" ? adv.paid : 0;
    const remaining = Math.max(0, p.quote_cents - advancePaid);
    const id = createInvoice({
      clientId: p.client_id,
      projectId,
      kind: "final",
      currency: p.currency,
      dueInDays: 7,
      items: [
        { description: `${p.name} — agreed project price`, quantity: 1, unit_cents: p.quote_cents },
        ...(advancePaid ? [{ description: "Less: advance already paid", quantity: 1, unit_cents: -advancePaid }] : []),
      ],
      notes: `Final bill. Remaining amount: ${(remaining / 100).toFixed(2)} ${p.currency}. Pay to receive your project.`,
    });
    run("UPDATE projects SET final_invoice_id = ? WHERE id = ?", id, projectId);
    setStage(projectId, "final");
    return id;
  });
}

/** Called whenever an invoice becomes fully paid (ZiniPay or recorded manually). */
export function onInvoicePaid(invoiceId: number) {
  const inv = getInvoice(invoiceId);
  if (!inv || inv.balance > 0 || !inv.project_id) return;
  const p = getProject(inv.project_id);
  if (!p) return;
  if (inv.kind === "advance" && ["decision", "advance"].includes(p.stage)) setStage(p.id, "building");
  if (inv.kind === "final" && p.stage !== "delivered") setStage(p.id, "delivered");
}

/* ---------------- hosting & management subscriptions ---------------- */

export type Subscription = {
  id: number; client_id: number; project_id: number | null; name: string; amount_cents: number; currency: string; percent: number | null;
  status: "active" | "paused" | "cancelled"; start_date: string; next_bill_date: string; notes: string | null; created_at: string;
};

export function addMonths(iso: string, months: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, last));
  return target.toISOString().slice(0, 10);
}

export function startSubscription(o: { clientId: number; projectId: number | null; name: string; amountCents: number; currency: string; percent: number | null; startDate: string; notes?: string | null }) {
  const id = Number(
    run(
      "INSERT INTO subscriptions (client_id, project_id, name, amount_cents, currency, percent, status, start_date, next_bill_date, notes) VALUES (?,?,?,?,?,?,?,?,?,?)",
      o.clientId, o.projectId, o.name, o.amountCents, o.currency, o.percent, "active", o.startDate, o.startDate, o.notes ?? null,
    ).lastInsertRowid,
  );
  return id;
}

/**
 * Creates the monthly invoice for every active plan whose billing date has arrived.
 * Safe to call often (runs on admin/portal page loads); each month is billed once.
 */
export function generateDueSubscriptionInvoices() {
  const now = today();
  const due = all<Subscription>("SELECT * FROM subscriptions WHERE status = 'active' AND next_bill_date <= ?", now);
  const created: number[] = [];
  for (const s of due) {
    let next = s.next_bill_date;
    let guard = 0;
    while (next <= now && guard++ < 3) {
      const period = next.slice(0, 7);
      try {
        const invId = tx(() => {
          const id = createInvoice({
            clientId: s.client_id,
            projectId: s.project_id,
            kind: "subscription",
            currency: s.currency,
            dueInDays: 7,
            issueDate: next,
            subscriptionId: s.id,
            period,
            items: [{ description: `${s.name} — ${new Date(next + "T00:00:00Z").toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" })}`, quantity: 1, unit_cents: s.amount_cents }],
            notes: "Monthly hosting & management. Pay online with ZiniPay from your client portal.",
          });
          run("UPDATE subscriptions SET next_bill_date = ? WHERE id = ?", addMonths(next, 1), s.id);
          return id;
        });
        created.push(invId);
      } catch {
        // already billed for this period (unique index) — just move the date on
        run("UPDATE subscriptions SET next_bill_date = ? WHERE id = ?", addMonths(next, 1), s.id);
      }
      next = addMonths(next, 1);
    }
  }
  return created;
}
