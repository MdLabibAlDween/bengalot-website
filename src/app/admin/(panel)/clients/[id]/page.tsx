import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, btnSecondary, td, th } from "@/components/app/shell";
import { all, get } from "@/lib/db";
import { listInvoices } from "@/lib/invoices";
import { clientCode, cx, date, money, today } from "@/lib/format";
import { hostingTiers } from "@/lib/hosting";
import { clientPlans, hasPaidPlan } from "@/lib/plans";
import { listTickets } from "@/lib/tickets";
import { removeClientLogin, updateClient } from "../../actions";
import { requireStaff } from "@/lib/auth";
import { ClientFields } from "@/components/app/client-fields";
import { PaymentForm } from "../../invoices/[id]/payment-form";
import { PlanForm } from "./plan-form";
import { PortalAccessForm, ResetPasswordForm } from "./portal-access";

type Client = { id: number; company: string; contact_name: string; email: string; phone: string | null; country: string | null; address: string | null; created_at: string };

export default async function ClientDetail({ params }: PageProps<"/admin/clients/[id]">) {
  const session = await requireStaff();
  const isAdmin = session.role === "admin";
  const canManage = isAdmin || session.role === "staff";
  const canInvoice = isAdmin || session.role === "finance";
  const id = Number((await params).id);
  const c = get<Client>("SELECT * FROM clients WHERE id = ?", id);
  if (!c) notFound();
  const users = all<{ id: number; email: string; created_at: string }>("SELECT id, email, created_at FROM users WHERE client_id = ?", id);
  const plans = clientPlans(id);
  const paid = hasPaidPlan(id);
  const invoices = listInvoices(id);
  // oldest unpaid monthly bill: the payment to record next
  const unpaid = invoices
    .filter((i) => i.kind === "subscription" && ["sent", "partial", "overdue"].includes(i.displayStatus))
    .sort((a, b) => a.issue_date.localeCompare(b.issue_date))[0];
  const tickets = canManage ? listTickets({ clientId: id }).slice(0, 5) : [];
  const steps = [
    { label: "Plan started", done: plans.some((p) => p.status === "active") },
    { label: "First month paid", done: paid },
    { label: "Login created", done: users.length > 0 },
  ];

  return (
    <>
      <PageHeader title={c.company} desc={`${c.contact_name} · ${c.email} · client since ${date(c.created_at)}`} />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full border border-line bg-surface px-3 py-1.5">Client ID <b className="ml-1 font-mono">{clientCode(id)}</b></span>
        {steps.map((s, i) => (
          <span key={s.label} className={cx("inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5", s.done ? "border-emerald-500/30 text-emerald-400" : "border-line text-muted")}>
            {s.done ? <Check className="size-3.5" /> : <span className="font-mono text-xs">{i + 1}</span>} {s.label}
          </span>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <Panel title="Hosting + maintenance plan" action={canInvoice && plans.length > 0 ? <Link href="/admin/subscriptions" className="text-xs text-muted hover:text-ink">Change plan</Link> : undefined}>
            {plans.length > 0 ? (
              <ul className="divide-y divide-line">
                {plans.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-3 px-5 py-4 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted">{canInvoice ? `${money(p.amount_cents, p.currency)} per month · ` : ""}next bill {date(p.next_bill_date)}</p>
                    </div>
                    <Badge status={p.status === "active" ? "paid" : "on_hold"}>{p.status}</Badge>
                  </li>
                ))}
              </ul>
            ) : canInvoice ? (
              <PlanForm clientId={id} tiers={hostingTiers()} today={today()} />
            ) : (
              <Empty>No plan yet. An admin or finance member can start one.</Empty>
            )}
          </Panel>
          {canInvoice && unpaid && (
            <Panel title={`Record payment for ${unpaid.number}`} action={<span className="text-xs text-muted">{money(unpaid.balance, unpaid.currency)} due {date(unpaid.due_date)}</span>}>
              <PaymentForm invoiceId={unpaid.id} balance={unpaid.balance} today={today()} />
            </Panel>
          )}
          {canInvoice && (
            <Panel title="Invoices">
              {invoices.length === 0 ? <Empty>No invoices yet.</Empty> : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px]">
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
                </div>
              )}
            </Panel>
          )}
          {canManage && (
            <Panel title="Support tickets">
              {tickets.length === 0 ? <Empty>No tickets from this client.</Empty> : (
                <ul className="divide-y divide-line">
                  {tickets.map((t) => (
                    <li key={t.id}>
                      <Link href={`/admin/tickets/${t.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-ink/[0.02]">
                        <span className="font-mono text-xs text-muted">#{t.id}</span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.subject}</span>
                        <Badge status={t.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}
        </div>
        <div className="min-w-0 space-y-6">
          <Panel title="Client login">
            {users.length ? (
              <div className="divide-y divide-line">
                {users.map((u) => (
                  <div key={u.id} className="p-5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{u.email}</p>
                        <p className="text-xs text-emerald-400">Can sign in since {date(u.created_at)}</p>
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
            ) : !paid ? (
              <div className="flex gap-3 p-5 text-sm text-muted">
                <Lock className="mt-0.5 size-4 shrink-0" />
                <p>Locked until this client has an active plan and the first month is paid.</p>
              </div>
            ) : isAdmin ? (
              <PortalAccessForm clientId={id} email={c.email} />
            ) : (
              <p className="p-5 text-sm text-muted">The plan is paid. Ask an admin to create the login.</p>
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
