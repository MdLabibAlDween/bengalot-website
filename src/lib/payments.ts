import "server-only";
import { randomBytes } from "node:crypto";
import { get, run, tx } from "./db";
import { getInvoice } from "./invoices";
import { today } from "./format";
import { verifyPayment, type ZiniVerify } from "./zinipay";
import { onInvoicePaid } from "./workflow";
import { afterPayment } from "./jobs";

export type GatewaySession = {
  id: number;
  ref: string;
  invoice_id: number;
  gateway: string;
  gateway_invoice_id: string | null;
  payment_url: string | null;
  amount_cents: number;
  amount_bdt: number;
  status: string;
};

export const newRef = () => randomBytes(12).toString("hex");

export function getSessionByRef(ref: string) {
  return get<GatewaySession>("SELECT * FROM gateway_sessions WHERE ref = ?", ref);
}

/** Record a confirmed gateway payment exactly once and update the invoice status. */
export function recordGatewayPayment(s: GatewaySession, method: string, reference: string) {
  return tx(() => {
    const fresh = get<{ status: string }>("SELECT status FROM gateway_sessions WHERE id = ?", s.id);
    if (fresh?.status === "completed") return false;
    if (reference && get("SELECT id FROM payments WHERE reference = ?", reference)) {
      run("UPDATE gateway_sessions SET status = 'completed' WHERE id = ?", s.id);
      return false;
    }
    run(
      "INSERT INTO payments (invoice_id, amount_cents, method, reference, paid_at) VALUES (?,?,?,?,?)",
      s.invoice_id, s.amount_cents, method, reference || s.ref, today(),
    );
    run("UPDATE gateway_sessions SET status = 'completed' WHERE id = ?", s.id);
    const inv = getInvoice(s.invoice_id);
    if (inv) run("UPDATE invoices SET status = ? WHERE id = ?", inv.balance <= 0 ? "paid" : "partial", s.invoice_id);
    if (inv && inv.balance <= 0) onInvoicePaid(s.invoice_id);
    run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", "zinipay", `Payment received on ${inv?.number ?? s.invoice_id} (${method})`);
    return true;
  });
}

/**
 * Ask ZiniPay for the real status of a session and settle it.
 * Never trusts the browser redirect or webhook body: only the verify API decides.
 */
export async function settleZiniSession(s: GatewaySession, ziniInvoiceId?: string | null): Promise<"paid" | "pending" | "failed"> {
  if (s.status === "completed") return "paid";
  const id = ziniInvoiceId || s.gateway_invoice_id;
  if (!id) return "pending";
  if (ziniInvoiceId && ziniInvoiceId !== s.gateway_invoice_id) {
    run("UPDATE gateway_sessions SET gateway_invoice_id = ? WHERE id = ?", ziniInvoiceId, s.id);
  }
  let v: ZiniVerify;
  try {
    v = await verifyPayment(id);
  } catch {
    return "pending";
  }
  const status = String(v.status ?? "").toUpperCase();
  if (status !== "COMPLETED") {
    if (["FAILED", "CANCELLED", "CANCELED", "EXPIRED"].includes(status)) {
      run("UPDATE gateway_sessions SET status = 'failed' WHERE id = ? AND status = 'pending'", s.id);
      return "failed";
    }
    return "pending";
  }
  // the paid amount must cover what we asked for (allow 1 taka rounding)
  const paid = Number(v.amount);
  if (Number.isFinite(paid) && paid + 1 < s.amount_bdt) return "pending";
  // if ZiniPay echoes our metadata, it must belong to this session
  const metaRef = v.metadata && typeof v.metadata === "object" ? (v.metadata as Record<string, unknown>).ref : undefined;
  if (metaRef !== undefined && metaRef !== s.ref) return "pending";

  const method = `ZiniPay${v.payment_method ? ` · ${v.payment_method}` : ""}`;
  if (recordGatewayPayment(s, method, String(v.transaction_id ?? ""))) await afterPayment(s.invoice_id, s.amount_cents);
  return "paid";
}
