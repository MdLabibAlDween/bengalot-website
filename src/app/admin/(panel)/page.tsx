import Link from "next/link";
import { AlertTriangle, ArrowUpRight, FolderKanban, Inbox, TrendingUp, Wallet } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, Stat, btnPrimary, btnSecondary, td, th } from "@/components/app/shell";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import { all, get } from "@/lib/db";
import { listInvoices } from "@/lib/invoices";
import { date, money, shortMoney } from "@/lib/format";
import { serviceName } from "@/lib/content";
import { requireStaff } from "@/lib/auth";

const currencyColor: Record<string, string> = { BDT: "bg-brand-2", USD: "bg-sky-400", EUR: "bg-violet-400", GBP: "bg-amber-400" };

export default async function AdminDashboard() {
  const session = await requireStaff();
  const canInvoice = session.role === "admin" || session.role === "finance";
  const invoices = listInvoices();
  const thisMonth = new Date().toISOString().slice(0, 7);

  // Never sum payments from different currencies: group by currency everywhere.
  const revenueMonth = all<{ currency: string; v: number }>(
    `SELECT i.currency, SUM(p.amount_cents) v FROM payments p JOIN invoices i ON i.id = p.invoice_id
     WHERE substr(p.paid_at,1,7) = ? GROUP BY i.currency`,
    thisMonth,
  );
  const revenueTotals = sumByCurrency(revenueMonth.map((r) => ({ cents: r.v, currency: r.currency })));
  const outstanding = sumByCurrency(invoices.filter((i) => ["sent", "partial", "overdue"].includes(i.displayStatus)).map((i) => ({ cents: i.balance, currency: i.currency })));
  const overdue = invoices.filter((i) => i.displayStatus === "overdue");
  const newLeads = get<{ n: number }>("SELECT COUNT(*) n FROM leads WHERE status='new'")!.n;
  const activeProjectsCount = get<{ n: number }>("SELECT COUNT(*) n FROM projects WHERE status != 'completed'")!.n;
  const activeProjects = all<{ id: number; name: string; company: string; status: string; progress: number; due_date: string | null; service: string }>(
    "SELECT p.*, c.company FROM projects p JOIN clients c ON c.id = p.client_id WHERE p.status != 'completed' ORDER BY p.due_date LIMIT 6",
  );
  const leads = all<{ id: number; name: string; company: string | null; service: string | null; status: string; created_at: string }>(
    "SELECT * FROM leads ORDER BY created_at DESC LIMIT 5",
  );
  const pipeline = all<{ status: string; n: number }>("SELECT status, COUNT(*) n FROM leads GROUP BY status");
  const pipeOrder = ["new", "contacted", "proposal", "negotiation", "won", "lost"];

  // revenue last 6 months, grouped by month and currency
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (5 - i));
    return d.toISOString().slice(0, 7);
  });
  const rev = all<{ m: string; currency: string; v: number }>(
    `SELECT substr(p.paid_at,1,7) m, i.currency, SUM(p.amount_cents) v
     FROM payments p JOIN invoices i ON i.id = p.invoice_id
     WHERE substr(p.paid_at,1,7) >= ? GROUP BY m, i.currency`,
    months[0],
  );
  const byMonth = new Map<string, Record<string, number>>();
  const currencies: string[] = [];
  for (const r of rev) {
    const t = byMonth.get(r.m) ?? {};
    t[r.currency] = (t[r.currency] ?? 0) + r.v;
    byMonth.set(r.m, t);
    if (!currencies.includes(r.currency)) currencies.push(r.currency);
  }
  const revData = months.map((m) => ({ m, totals: byMonth.get(m) ?? {} }));
  const maxRev = Math.max(1, ...revData.flatMap((r) => Object.values(r.totals)));

  return (
    <>
      <PageHeader
        title="Dashboard"
        desc="Your agency at a glance."
        actions={
          <>
            <Link href="/admin/leads" className={btnSecondary}>View leads</Link>
            {canInvoice && <Link href="/admin/invoices/new" className={btnPrimary}>New invoice</Link>}
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Revenue this month" value={<MoneyTotal totals={revenueTotals} />} icon={<TrendingUp className="size-4" />} hint="Payments received" />
        <Stat label="Outstanding" value={<MoneyTotal totals={outstanding} />} icon={<Wallet className="size-4" />} hint={`${overdue.length} overdue`} />
        <Stat label="New leads" value={String(newLeads)} icon={<Inbox className="size-4" />} hint="Waiting for first contact" />
        <Stat label="Active projects" value={String(activeProjectsCount)} icon={<FolderKanban className="size-4" />} hint="Not yet completed" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel
          title="Revenue — last 6 months"
          className="xl:col-span-2"
          action={currencies.length > 1 ? (
            <div className="flex gap-3 text-xs text-muted">
              {currencies.map((c) => (
                <span key={c} className="flex items-center gap-1.5">
                  <span className={`size-2 rounded-full ${currencyColor[c] ?? "bg-muted"}`} />{c}
                </span>
              ))}
            </div>
          ) : undefined}
        >
          <div className="flex h-60 items-end gap-3 px-5 pb-5 pt-8 sm:gap-6">
            {revData.map((r) => (
              <div key={r.m} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="flex flex-col items-center gap-0.5 text-[10px] tabular-nums text-muted">
                  {Object.entries(r.totals).filter(([, v]) => v).map(([c, v]) => <span key={c}>{shortMoney(v, c)}</span>)}
                </span>
                <div className="flex w-full items-end justify-center gap-1">
                  {Object.entries(r.totals).map(([c, v]) => (
                    <div key={c} className={`w-full max-w-6 rounded-t-md ${currencyColor[c] ?? "bg-brand-2"}`} style={{ height: `${Math.max(2, (v / maxRev) * 100)}%` }} />
                  ))}
                </div>
                <span className="text-xs text-muted">{new Date(r.m + "-01T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" })}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Lead pipeline">
          <div className="space-y-3 p-5">
            {pipeOrder.map((st) => {
              const v = pipeline.find((p) => p.status === st)?.n ?? 0;
              const total = Math.max(1, pipeline.reduce((s, p) => s + p.n, 0));
              return (
                <div key={st}>
                  <div className="flex justify-between text-sm"><span className="capitalize">{st}</span><span className="tabular-nums text-muted">{v}</span></div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-ink/5"><div className="h-full rounded-full bg-brand" style={{ width: `${(v / total) * 100}%` }} /></div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Overdue invoices" action={<Link href="/admin/invoices" className="text-xs text-muted hover:text-ink">All invoices</Link>}>
          {overdue.length === 0 ? (
            <Empty>Nothing overdue. Nice.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {overdue.map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/invoices/${i.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-ink/[0.02]">
                    <AlertTriangle className="size-4 text-red-400" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{i.number} · {i.company}</p>
                      <p className="text-xs text-muted">Due {date(i.due_date)}</p>
                    </div>
                    <span className="text-sm font-medium tabular-nums">{money(i.balance, i.currency)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Recent leads" action={<Link href="/admin/leads" className="text-xs text-muted hover:text-ink">All leads</Link>}>
          <ul className="divide-y divide-line">
            {leads.map((l) => (
              <li key={l.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{l.name}{l.company ? ` · ${l.company}` : ""}</p>
                  <p className="text-xs text-muted">{serviceName(l.service)} · {date(l.created_at)}</p>
                </div>
                <Badge status={l.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Active projects" className="mt-6" action={<Link href="/admin/projects" className="text-xs text-muted hover:text-ink">All projects</Link>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-line"><tr><th className={th}>Project</th><th className={th}>Client</th><th className={th}>Status</th><th className={th}>Progress</th><th className={th}>Due</th><th /></tr></thead>
            <tbody className="divide-y divide-line">
              {activeProjects.map((p) => (
                <tr key={p.id} className="hover:bg-ink/[0.02]">
                  <td className={td}><span className="font-medium">{p.name}</span><span className="block text-xs text-muted">{serviceName(p.service)}</span></td>
                  <td className={td}>{p.company}</td>
                  <td className={td}><Badge status={p.status} /></td>
                  <td className={td}>
                    <div className="flex items-center gap-2"><div className="h-1.5 w-24 rounded-full bg-ink/5"><div className="h-full rounded-full bg-brand-2" style={{ width: `${p.progress}%` }} /></div><span className="text-xs tabular-nums text-muted">{p.progress}%</span></div>
                  </td>
                  <td className={`${td} text-muted`}>{date(p.due_date)}</td>
                  <td className={td}><Link href={`/admin/projects/${p.id}`} className="text-muted hover:text-ink"><ArrowUpRight className="size-4" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
