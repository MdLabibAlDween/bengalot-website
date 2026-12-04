import Link from "next/link";
import { Plus } from "lucide-react";
import { Empty, PageHeader, Panel, btnPrimary, td, th } from "@/components/app/shell";
import { all } from "@/lib/db";
import { listInvoices } from "@/lib/invoices";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import { requireStaff } from "@/lib/auth";

export default async function ClientsPage() {
  const session = await requireStaff();
  const canManage = session.role === "admin" || session.role === "staff";
  const clients = all<{ id: number; company: string; contact_name: string; email: string; country: string | null; projects: number; portal: number }>(
    `SELECT c.*, (SELECT COUNT(*) FROM projects p WHERE p.client_id = c.id) projects,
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
              <thead className="border-b border-line"><tr><th className={th}>Company</th><th className={th}>Contact</th><th className={th}>Projects</th><th className={th}>Paid</th><th className={th}>Balance due</th><th className={th}>Portal</th></tr></thead>
              <tbody className="divide-y divide-line">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-ink/[0.02]">
                    <td className={td}><Link href={`/admin/clients/${c.id}`} className="font-medium hover:text-brand">{c.company}</Link><span className="block text-xs text-muted">{c.country ?? "—"}</span></td>
                    <td className={td}>{c.contact_name}<span className="block text-xs text-muted">{c.email}</span></td>
                    <td className={`${td} tabular-nums`}>{c.projects}</td>
                    <td className={`${td} tabular-nums`}><MoneyTotal totals={billed(c.id)} /></td>
                    <td className={`${td} tabular-nums`}><MoneyTotal totals={due(c.id)} /></td>
                    <td className={td}>{c.portal ? <span className="text-xs text-emerald-400">Active</span> : <span className="text-xs text-muted">No access</span>}</td>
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
