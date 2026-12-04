import Link from "next/link";
import { Badge, Empty, PageHeader, Panel, Stat, btnPrimary, btnSecondary, td, th } from "@/components/app/shell";
import { all } from "@/lib/db";
import { date, money } from "@/lib/format";
import { mailEnabled } from "@/lib/mailer";
import { requireStaff } from "@/lib/auth";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import type { Subscription } from "@/lib/workflow";
import { runBillingNow, updateSubscription } from "./actions";
import { TestEmailButton } from "./test-email";

export const metadata = { title: "Subscriptions" };

export default async function SubscriptionsPage() {
  const session = await requireStaff(["admin", "finance"]);
  const isAdmin = session.role === "admin";
  const subs = all<Subscription & { company: string; project_name: string | null; quote_cents: number | null; unpaid: number }>(
    `SELECT s.*, c.company, p.name project_name, p.quote_cents,
       (SELECT COUNT(*) FROM invoices i WHERE i.subscription_id = s.id AND i.status IN ('sent','partial')) unpaid
     FROM subscriptions s JOIN clients c ON c.id = s.client_id LEFT JOIN projects p ON p.id = s.project_id
     ORDER BY CASE s.status WHEN 'active' THEN 0 WHEN 'paused' THEN 1 ELSE 2 END, s.next_bill_date`,
  );
  const active = subs.filter((s) => s.status === "active");
  const mrr = sumByCurrency(active.map((s) => ({ cents: s.amount_cents, currency: s.currency })));
  const emails = all<{ id: number; to_email: string; subject: string; status: string; error: string | null; created_at: string }>("SELECT * FROM email_log ORDER BY id DESC LIMIT 25");

  return (
    <>
      <PageHeader
        title="Hosting & management plans"
        desc="Monthly plans billed automatically. Clients get an email 5 days before renewal, on the due date, and overdue / suspension warnings."
        actions={<form action={async () => { "use server"; await runBillingNow(); }}><button className={btnPrimary}>Run billing & reminders now</button></form>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Active plans" value={String(active.length)} />
        <Stat label="Monthly recurring" value={<MoneyTotal totals={mrr} />} />
        <Stat label="Plans with unpaid invoices" value={String(subs.filter((s) => s.unpaid > 0).length)} />
      </div>

      <Panel className="mt-6">
        {subs.length === 0 ? (
          <Empty>No plans yet. Start one from a delivered project (Projects → project → Hosting &amp; management).</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="border-b border-line">
                <tr><th className={th}>Client / plan</th><th className={th}>Amount / month</th><th className={th}>Next bill</th><th className={th}>Status</th><th className={th}>Edit</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {subs.map((s) => (
                  <tr key={s.id} className="align-top">
                    <td className={td}>
                      <p className="font-medium">{s.company}</p>
                      <p className="text-xs text-muted">{s.name}</p>
                      {s.project_id && <Link href={`/admin/projects/${s.project_id}`} className="text-xs text-brand hover:underline">{s.project_name}</Link>}
                    </td>
                    <td className={`${td} tabular-nums`}>
                      {money(s.amount_cents, s.currency)}
                      {s.percent != null && <span className="block text-xs text-muted">{s.percent}% of project</span>}
                    </td>
                    <td className={td}>
                      {date(s.next_bill_date)}
                      {s.unpaid > 0 && <span className="block text-xs text-red-400">{s.unpaid} unpaid invoice{s.unpaid > 1 ? "s" : ""}</span>}
                    </td>
                    <td className={td}><Badge status={s.status === "active" ? "paid" : s.status === "paused" ? "on_hold" : "void"}>{s.status}</Badge></td>
                    <td className={td}>
                      <form action={updateSubscription} className="flex flex-wrap items-center gap-2">
                        <input type="hidden" name="id" value={s.id} />
                        <input name="amount" inputMode="decimal" defaultValue={(s.amount_cents / 100).toFixed(2)} className="input !h-9 !w-28 !py-0 text-sm" aria-label="Monthly amount" />
                        <input name="next_bill_date" type="date" defaultValue={s.next_bill_date} className="input !h-9 !w-40 !py-0 text-sm" aria-label="Next bill date" />
                        <select name="status" defaultValue={s.status} className="input !h-9 !w-32 !py-0 text-sm" aria-label="Status">
                          <option value="active">active</option><option value="paused">paused</option><option value="cancelled">cancelled</option>
                        </select>
                        <button className={btnSecondary}>Save</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="Email (Purelymail SMTP)" className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5 text-sm">
          <p>{mailEnabled() ? <span className="text-emerald-400">SMTP configured</span> : <span className="text-amber-300">SMTP not configured — emails are only logged. Set SMTP_USER / SMTP_PASS in .env.</span>}</p>
          {isAdmin && <TestEmailButton />}
        </div>
        {emails.length === 0 ? <Empty>No emails yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-line"><tr><th className={th}>When</th><th className={th}>To</th><th className={th}>Subject</th><th className={th}>Status</th></tr></thead>
              <tbody className="divide-y divide-line">
                {emails.map((e) => (
                  <tr key={e.id}>
                    <td className={`${td} whitespace-nowrap text-muted`}>{date(e.created_at)}</td>
                    <td className={td}>{e.to_email}</td>
                    <td className={td}>{e.subject}{e.error && <span className="block text-xs text-muted">{e.error}</span>}</td>
                    <td className={td}><Badge status={e.status === "sent" ? "paid" : e.status === "failed" ? "overdue" : "draft"}>{e.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
