import Link from "next/link";
import { Empty, PageHeader, Panel, Stat, td, th } from "@/components/app/shell";
import { all } from "@/lib/db";
import { date, money } from "@/lib/format";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import { requireStaff } from "@/lib/auth";

export default async function PaymentsPage() {
  await requireStaff(["admin", "finance"]);
  const rows = all<{ id: number; amount_cents: number; method: string; reference: string | null; paid_at: string; invoice_id: number; number: string; currency: string; company: string }>(
    `SELECT p.*, i.number, i.currency, c.company FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN clients c ON c.id = i.client_id ORDER BY p.paid_at DESC, p.id DESC`,
  );
  const byMethod = rows.reduce<Record<string, Record<string, number>>>((m, r) => {
    const t = m[r.method] ?? {};
    t[r.currency] = (t[r.currency] ?? 0) + r.amount_cents;
    m[r.method] = t;
    return m;
  }, {});
  const total = sumByCurrency(rows.map((r) => ({ cents: r.amount_cents, currency: r.currency })));
  return (
    <>
      <PageHeader title="Payments" desc="Every payment received, across all gateways." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total received" value={<MoneyTotal totals={total} />} hint={`${rows.length} payments`} />
        {Object.entries(byMethod).slice(0, 3).map(([m, t]) => <Stat key={m} label={m} value={<MoneyTotal totals={t} />} />)}
      </div>
      <Panel className="mt-6">
        {rows.length === 0 ? <Empty>No payments yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line"><tr><th className={th}>Date</th><th className={th}>Invoice</th><th className={th}>Client</th><th className={th}>Method</th><th className={th}>Reference</th><th className={`${th} text-right`}>Amount</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-ink/[0.02]">
                    <td className={`${td} text-muted`}>{date(r.paid_at)}</td>
                    <td className={td}><Link href={`/admin/invoices/${r.invoice_id}`} className="font-medium hover:text-brand">{r.number}</Link></td>
                    <td className={td}>{r.company}</td>
                    <td className={td}>{r.method}</td>
                    <td className={`${td} font-mono text-xs text-muted`}>{r.reference ?? "—"}</td>
                    <td className={`${td} text-right tabular-nums text-emerald-400`}>{money(r.amount_cents, r.currency)}</td>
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
