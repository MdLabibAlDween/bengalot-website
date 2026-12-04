import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, Stat, btnPrimary, td, th } from "@/components/app/shell";
import { listInvoices, type DisplayStatus } from "@/lib/invoices";
import { cx, date, money, today } from "@/lib/format";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import { requireStaff } from "@/lib/auth";

const filters: (DisplayStatus | "all")[] = ["all", "draft", "sent", "partial", "overdue", "paid", "void"];

export default async function InvoicesPage({ searchParams }: PageProps<"/admin/invoices">) {
  await requireStaff(["admin", "finance"]);
  const f = String((await searchParams).status ?? "all");
  const all = listInvoices();
  const list = f === "all" ? all : all.filter((i) => i.displayStatus === f);
  const live = all.filter((i) => !["draft", "void"].includes(i.status));
  const outstanding = sumByCurrency(live.map((i) => ({ cents: i.balance, currency: i.currency })));
  const overdue = sumByCurrency(all.filter((i) => i.displayStatus === "overdue").map((i) => ({ cents: i.balance, currency: i.currency })));
  const collected = sumByCurrency(live.map((i) => ({ cents: i.paid, currency: i.currency })));

  // ageing buckets — grouped per currency so mixed totals are never added together
  const now = Date.parse(today());
  const buckets: Record<string, number>[] = [{}, {}, {}, {}];
  all.filter((i) => i.displayStatus === "overdue").forEach((i) => {
    const d = Math.floor((now - Date.parse(i.due_date)) / 864e5);
    const k = d <= 30 ? 0 : d <= 60 ? 1 : d <= 90 ? 2 : 3;
    buckets[k][i.currency] = (buckets[k][i.currency] ?? 0) + i.balance;
  });

  return (
    <>
      <PageHeader title="Invoices" desc="Create, send and track every invoice." actions={<Link href="/admin/invoices/new" className={btnPrimary}><Plus className="size-4" /> New invoice</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Collected" value={<MoneyTotal totals={collected} />} />
        <Stat label="Outstanding" value={<MoneyTotal totals={outstanding} />} />
        <Stat label="Overdue" value={<MoneyTotal totals={overdue} />} />
        <div className="rounded-2xl border border-line bg-surface/60 p-5">
          <p className="text-sm text-muted">Overdue ageing</p>
          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            {["0–30", "31–60", "61–90", "90+"].map((l, k) => (
              <div key={l}><p className="text-xs text-muted">{l}d</p><p className="text-sm font-medium tabular-nums"><MoneyTotal totals={buckets[k]} empty="—" /></p></div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-1.5">
        {filters.map((x) => (
          <Link key={x} href={`/admin/invoices?status=${x}`} className={cx("rounded-full border px-3 py-1 text-sm capitalize", f === x ? "border-brand bg-brand/10" : "border-line text-muted hover:text-ink")}>{x}</Link>
        ))}
      </div>
      <Panel className="mt-4">
        {list.length === 0 ? <Empty>No invoices here.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-line"><tr><th className={th}>Number</th><th className={th}>Client</th><th className={th}>Issued</th><th className={th}>Due</th><th className={`${th} text-right`}>Total</th><th className={`${th} text-right`}>Balance</th><th className={th}>Status</th></tr></thead>
              <tbody className="divide-y divide-line">
                {list.map((i) => (
                  <tr key={i.id} className="hover:bg-ink/[0.02]">
                    <td className={td}><Link href={`/admin/invoices/${i.id}`} className="font-medium hover:text-brand">{i.number}</Link></td>
                    <td className={td}>{i.company}<span className="block text-xs text-muted">{i.project_name ?? "—"}</span></td>
                    <td className={`${td} text-muted`}>{date(i.issue_date)}</td>
                    <td className={`${td} text-muted`}>{date(i.due_date)}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(i.total, i.currency)}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(i.balance, i.currency)}</td>
                    <td className={td}><Badge status={i.displayStatus} /></td>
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
