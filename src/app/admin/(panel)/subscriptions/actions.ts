"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { get, run } from "@/lib/db";
import { runJobs } from "@/lib/jobs";
import { startSubscription } from "@/lib/workflow";
import { verifySmtp, sendMail } from "@/lib/mailer";
import { agencySettings } from "@/lib/i18n-server";

const cents = (v: string) => Math.round(Number(v.replace(/[^0-9.]/g, "")) * 100) || 0;

export async function updateSubscription(fd: FormData) {
  const me = await requireStaff(["admin", "finance"]);
  const id = Number(fd.get("id"));
  const s = get<{ name: string }>("SELECT name FROM subscriptions WHERE id = ?", id);
  if (!s) return;
  const status = String(fd.get("status") ?? "");
  const amount = cents(String(fd.get("amount") ?? ""));
  const next = String(fd.get("next_bill_date") ?? "");
  if (["active", "paused", "cancelled"].includes(status)) run("UPDATE subscriptions SET status = ? WHERE id = ?", status, id);
  if (amount > 0) run("UPDATE subscriptions SET amount_cents = ? WHERE id = ?", amount, id);
  if (/^\d{4}-\d{2}-\d{2}$/.test(next)) run("UPDATE subscriptions SET next_bill_date = ? WHERE id = ?", next, id);
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", me.email, `Updated plan "${s.name}" (${status || "no status change"})`);
  revalidatePath("/admin/subscriptions");
}

/** Start a client's monthly maintenance + hosting plan. The first bill is created and emailed when it starts today or earlier. */
export async function startClientPlan(_: { error?: string } | null, fd: FormData): Promise<{ error?: string } | null> {
  const me = await requireStaff(["admin", "finance"]);
  const clientId = Number(fd.get("client_id"));
  const text = (k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
  if (!get("SELECT id FROM clients WHERE id = ?", clientId)) return { error: "Client not found." };
  if (get("SELECT id FROM subscriptions WHERE client_id = ? AND status != 'cancelled'", clientId)) return { error: "This client already has a plan. Change it in Monthly plans." };
  const amount = cents(text("amount", 20));
  if (amount <= 0) return { error: "Enter the monthly price." };
  const startDate = text("start_date", 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || Number.isNaN(Date.parse(startDate))) return { error: "Choose a start date." };
  const tier = text("tier", 40);
  const target = text("for", 100);
  startSubscription({
    clientId,
    projectId: null,
    name: `Maintenance + hosting${tier ? ` (${tier})` : ""}${target ? `: ${target}` : ""}`,
    amountCents: amount,
    currency: "BDT",
    percent: null,
    startDate,
  });
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", me.email, `Started monthly plan for client #${clientId}: BDT ${(amount / 100).toFixed(2)}`);
  await runJobs();
  revalidatePath("/admin", "layout");
  return null;
}

export async function runBillingNow() {
  await requireStaff(["admin", "finance"]);
  const r = await runJobs();
  revalidatePath("/admin/subscriptions");
  revalidatePath("/admin/invoices");
  return r;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- signature required by useActionState
export async function testEmail(_prev: { ok?: boolean; msg?: string } | null): Promise<{ ok?: boolean; msg?: string }> {
  const me = await requireStaff(["admin"]);
  const v = await verifySmtp();
  if (!v.ok) return { ok: false, msg: `SMTP not working: ${v.error}` };
  const r = await sendMail({
    to: me.email,
    subject: "Bengalot — test email",
    text: "Your Purelymail SMTP settings work. Clients will receive invoice, payment and renewal emails.",
    html: `<p>Your Purelymail SMTP settings work ✅</p><p>Clients will receive invoice, payment and renewal emails.</p><p>— ${agencySettings().email}</p>`,
  });
  return r === "sent" ? { ok: true, msg: `Test email sent to ${me.email}.` } : { ok: false, msg: `Sending failed (${r}). Check the email log below.` };
}
