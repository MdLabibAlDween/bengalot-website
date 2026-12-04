import "server-only";
import { get } from "./db";
import { generateDueSubscriptionInvoices, getProject } from "./workflow";
import { getInvoice } from "./invoices";
import { emailInvoice, emailPaymentReceived, emailStage, sendSubscriptionReminders } from "./notify";

/** Bill due monthly plans and send reminder emails. Safe to run any number of times. */
export async function runJobs() {
  const created = generateDueSubscriptionInvoices();
  for (const id of created) await emailInvoice(id);
  const reminders = await sendSubscriptionReminders();
  return { invoicesCreated: created.length, remindersSent: reminders };
}

declare global {
  var __bengalotJobsAt: number | undefined;
}

/**
 * Runs the jobs at most once an hour, triggered by normal page traffic (no cron needed).
 * For guaranteed daily runs also call /api/cron?key=CRON_SECRET from a scheduler.
 */
export function maybeRunJobs() {
  const now = Date.now();
  if (globalThis.__bengalotJobsAt && now - globalThis.__bengalotJobsAt < 60 * 60 * 1000) return;
  globalThis.__bengalotJobsAt = now;
  runJobs().catch((e) => console.error("[jobs]", e));
}

/** After any payment: receipt email + project stage email (each sent once). */
export async function afterPayment(invoiceId: number, amountCents: number) {
  await emailPaymentReceived(invoiceId, amountCents);
  const inv = getInvoice(invoiceId);
  if (inv?.project_id) {
    const p = getProject(inv.project_id);
    if (p && (p.stage === "building" || p.stage === "delivered")) await emailStage(p.id, p.stage);
  }
}

export const invoiceExists = (id: number) => !!get("SELECT id FROM invoices WHERE id = ?", id);
