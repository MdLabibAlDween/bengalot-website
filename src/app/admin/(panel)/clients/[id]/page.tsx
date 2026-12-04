import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, Stat, btnPrimary, btnSecondary, td, th } from "@/components/app/shell";
import { all, get } from "@/lib/db";
import { listInvoices } from "@/lib/invoices";
import { date, money } from "@/lib/format";
import { serviceName } from "@/lib/content";
import { removeClientLogin, updateClient } from "../../actions";
import { requireStaff } from "@/lib/auth";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import { ClientFields } from "@/components/app/client-fields";
import { PortalAccessForm, ResetPasswordForm } from "./portal-access";

type Client = { id: number; company: string; contact_name: string; email: string; phone: string | null; country: string | null; address: string | null; created_at: string };

export default async function ClientDetail({ params }: PageProps<"/admin/clients/[id]">) {
  const session = await requireStaff();
  const isAdmin = session.role === "admin";
  const canManage = session.role === "admin" || session.role === "staff";
  const canInvoice = session.role === "admin" || session.role === "finance";
  const id = Number((await params).id);
  const c = get<Client>("SELECT * FROM clients WHERE id = ?", id);
  if (!c) notFound();
  const projects = all<{ id: number; name: string; service: string; status: string; progress: number }>("SELECT * FROM projects WHERE client_id = ? ORDER BY created_at DESC", id);
  const invoices = listInvoices(id);
  const users = all<{ id: number; email: string; created_at: string }>("SELECT id, email, created_at FROM users WHERE client_id = ?", id);
  const paid = sumByCurrency(invoices.map((i) => ({ cents: i.paid, currency: i.currency })));
  const due = sumByCurrency(invoices.filter((i) => !["draft", "void"].includes(i.status)).map((i) => ({ cents: i.balance, currency: i.currency })));

  return (
    <>
      <PageHeader
        title={c.company}
        desc={`${c.contact_name} · ${c.email} · client since ${date(c.created_at)}`}
        actions={
          <>
            {canManage && <Link href={`/admin/projects/new?client=${id}`} className={btnSecondary}><Plus className="size-4" /> Project</Link>}
            {canInvoice && <Link href={`/admin/invoices/new?client=${id}`} className={btnPrimary}><Plus className="size-4" /> Invoice</Link>}
          </>
        }
      />
      <div className={`grid gap-4 ${canInvoice ? "sm:grid-cols-3" : ""}`}>
        {canInvoice && <Stat label="Total paid" value={<MoneyTotal totals={paid} />} />}
        {canInvoice && <Stat label="Balance due" value={<MoneyTotal totals={due} />} />}
        <Stat label="Projects" value={String(projects.length)} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel title="Projects">
            {projects.length === 0 ? <Empty>No projects yet.</Empty> : (
              <ul className="divide-y divide-line">
                {projects.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/projects/${p.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-ink/[0.02]">
                      <div className="flex-1"><p className="text-sm font-medium">{p.name}</p><p className="text-xs text-muted">{serviceName(p.service)} · {p.progress}%</p></div>
                      <Badge status={p.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          {canInvoice && (
            <Panel title="Invoices">
              {invoices.length === 0 ? <Empty>No invoices yet.</Empty> : (
                <table className="w-full">
                  <thead className="border-b border-line"><tr><th className={th}>Number</th><th className={th}>Issued</th><th className={th}>Total</th><th className={th}>Status</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {invoices.map((i) => (
                      <tr key={i.id} className="hover:bg-ink/[0.02]">
                        <td className={td}><Link href={`/admin/invoices/${i.id}`} className="font-medium hover:text-brand">{i.number}</Link></td>
                        <td className={`${td} text-muted`}>{date(i.issue_date)}</td>
                        <td className={`${td} tabular-nums`}>{money(i.total, i.currency)}</td>
                        <td className={td}><Badge status={i.displayStatus} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Panel>
          )}
        </div>
        <div className="space-y-6">
          <Panel title="Client portal">
            {users.length ? (
              <div className="divide-y divide-line">
                {users.map((u) => (
                  <div key={u.id} className="p-5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-medium">{u.email}</p>
                        <p className="text-xs text-emerald-400">Portal access active · since {date(u.created_at)}</p>
                      </div>
                      {isAdmin && (
                        <form action={removeClientLogin}>
                          <input type="hidden" name="user_id" value={u.id} />
                          <button className="text-xs text-muted hover:text-red-400">Remove</button>
                        </form>
                      )}
                    </div>
                    {isAdmin && <div className="mt-2"><ResetPasswordForm userId={u.id} /></div>}
                  </div>
                ))}
              </div>
            ) : isAdmin ? (
              <PortalAccessForm clientId={id} email={c.email} />
            ) : (
              <p className="p-5 text-sm text-muted">No portal login yet. Ask an admin to create one after the project is agreed on WhatsApp.</p>
            )}
          </Panel>
          {canManage && (
            <Panel title="Details">
              <form action={updateClient} className="space-y-4 p-5">
                <input type="hidden" name="id" value={id} />
                <ClientFields c={c} />
                <button className={btnSecondary}>Save changes</button>
              </form>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
