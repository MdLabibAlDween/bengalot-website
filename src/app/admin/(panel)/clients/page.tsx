import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, btnPrimary, td, th } from "@/components/app/shell";
import { all } from "@/lib/db";
import { listInvoices } from "@/lib/invoices";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import { requireStaff } from "@/lib/auth";
import { clientCode } from "@/lib/format";

export default async function ClientsPage() {
  const session = await requireStaff();
  const canManage = session.role === "admin" || session.role === "staff";
  const clients = all<{ id: number; company: string; contact_name: string; email: string; country: string | null; plan: string | null; portal: number }>(
    `SELECT c.*, (SELECT s.status FROM subscriptions s WHERE s.client_id = c.id AND s.status != 'cancelled' ORDER BY s.status LIMIT 1) plan,
            (SELECT COUNT(*) FROM users u WHERE u.client_id = c.id) portal
     FROM clients c ORDER BY c.company`,
  );
  const inv = listInvoices();
  const billed = (id: number) => sumByCurrency(inv.filter((i) => i.client_id === id && i.status !== "void").map((i) => ({ cents: i.paid, currency: i.currency })));
  const due = (id: number) => sumByCurrency(inv.filter((i) => i.client_id === id && i.status !== "void" && i.status !== "draft").map((i) => ({ cents: i.balance, currency: i.currency })));

  return (
    <>
      <PageHeader title="Clients" desc={`${clients.length} clients`} actions={canManage ? <Link href="/admin/clients/new" className={btnPrimary}><Plus className="size-4" /> New client</Link> : undefined} />
      <Panel>
        {clients.length === 0 ? <Empty>No clients yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-line"><tr><th className={th}>Company</th><th className={th}>Contact</th><th className={th}>Plan</th><th className={th}>Paid</th><th className={th}>Balance due</th><th className={th}>Login</th></tr></thead>
              <tbody className="divide-y divide-line">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-ink/[0.02]">
                    <td className={td}><Link href={`/admin/clients/${c.id}`} className="font-medium hover:text-brand">{c.company}</Link><span className="block font-mono text-xs text-muted">{clientCode(c.id)}</span></td>
                    <td className={td}>{c.contact_name}<span className="block text-xs text-muted">{c.email}</span></td>
                    <td className={td}>{c.plan ? <Badge status={c.plan === "active" ? "paid" : "on_hold"}>{c.plan}</Badge> : <span className="text-xs text-muted">No plan</span>}</td>
                    <td className={`${td} tabular-nums`}><MoneyTotal totals={billed(c.id)} /></td>
                    <td className={`${td} tabular-nums`}><MoneyTotal totals={due(c.id)} /></td>
                    <td className={td}>{c.portal ? <span className="text-xs text-emerald-400">Given</span> : <span className="text-xs text-muted">Not given</span>}</td>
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
