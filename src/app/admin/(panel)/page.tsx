import Link from "next/link";
import { AlertTriangle, Building2, ChevronRight, CreditCard, LifeBuoy, Mail, Plus, Wallet } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, Stat, btnPrimary } from "@/components/app/shell";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import { all, get } from "@/lib/db";
import { listInvoices } from "@/lib/invoices";
import { date, money } from "@/lib/format";
import { requireStaff } from "@/lib/auth";
import { listTickets, waitingOnStaff } from "@/lib/tickets";
import { waTo } from "@/lib/whatsapp";

export default async function AdminDashboard() {
  const session = await requireStaff();
  const canInvoice = session.role === "admin" || session.role === "finance";
  const canSupport = session.role === "admin" || session.role === "staff";

  const activePlans = all<{ client_id: number; amount_cents: number; currency: string }>("SELECT client_id, amount_cents, currency FROM subscriptions WHERE status = 'active'");
  const unpaid = canInvoice ? listInvoices().filter((i) => ["sent", "partial", "overdue"].includes(i.displayStatus)).sort((a, b) => a.due_date.localeCompare(b.due_date)) : [];
  const waiting = waitingOnStaff();
  const tickets = canSupport
    ? listTickets({ status: "active" }).sort((a, b) => Number(b.last_reply_by === "client") - Number(a.last_reply_by === "client")).slice(0, 8)
    : [];
  const clients = get<{ n: number }>("SELECT COUNT(*) n FROM clients")!.n;
  // Website enquiries go to the staff inbox. Any that could not be emailed are shown here, so none is lost.
  const missed = canSupport
    ? all<{ id: number; name: string; email: string; phone: string | null; message: string; created_at: string }>(
        `SELECT id, name, email, phone, message, created_at FROM leads l
         WHERE created_at >= datetime('now', '-30 days') AND NOT EXISTS (
           SELECT 1 FROM email_log e WHERE e.status = 'sent' AND e.subject LIKE '[Bengalot] New enquiry ' || printf('BSA-L%04d', l.id) || ':%')
         ORDER BY id DESC LIMIT 20`,
      )
    : [];

  return (
    <>
      <PageHeader
        title="Dashboard"
        desc="Support for clients on a hosting + maintenance plan."
        actions={canSupport ? <Link href="/admin/clients/new" className={btnPrimary}><Plus className="size-4" /> New client</Link> : undefined}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Waiting for our reply" value={String(waiting)} icon={<LifeBuoy className="size-4" />} hint="Support tickets" />
        <Stat label="Active plans" value={String(activePlans.length)} icon={<CreditCard className="size-4" />} hint="Hosting + maintenance" />
        {canInvoice && <Stat label="Monthly income" value={<MoneyTotal totals={sumByCurrency(activePlans.map((p) => ({ cents: p.amount_cents, currency: p.currency })))} />} icon={<Wallet className="size-4" />} hint="From active plans" />}
        <Stat label="Clients" value={String(clients)} icon={<Building2 className="size-4" />} hint={`${new Set(activePlans.map((p) => p.client_id)).size} with an active plan`} />
      </div>

      {missed.length > 0 && (
        <Panel title="Website enquiries that could not be emailed to you" className="mt-6">
          <ul className="divide-y divide-line">
            {missed.map((l) => {
              const wa = waTo(l.phone, `Hi ${l.name.split(" ")[0]}, this is Bengalot. Thanks for your message on our website!`);
              return (
                <li key={l.id} className="flex flex-wrap items-start gap-3 px-5 py-4 text-sm">
                  <Mail className="mt-0.5 size-4 shrink-0 text-amber-400" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{l.name} <span className="font-normal text-muted">· {l.phone || "no phone"} · {l.email} · {date(l.created_at)}</span></p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-muted">{l.message}</p>
                  </div>
                  {wa && <a href={wa} target="_blank" rel="noreferrer" className="rounded-md bg-[#25D366]/15 px-2.5 py-1 text-xs font-medium text-[#25D366] hover:bg-[#25D366]/25">WhatsApp</a>}
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      <div className={`mt-6 grid gap-6 ${canSupport && canInvoice ? "xl:grid-cols-2" : ""}`}>
        {canSupport && (
          <Panel title="Open tickets" action={<Link href="/admin/tickets" className="text-xs text-muted hover:text-ink">All tickets</Link>}>
            {tickets.length === 0 ? <Empty>No open tickets.</Empty> : (
              <ul className="divide-y divide-line">
                {tickets.map((t) => (
                  <li key={t.id}>
                    <Link href={`/admin/tickets/${t.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-ink/[0.02]">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.subject}</p>
                        <p className="text-xs text-muted">{t.company} · {date(t.updated_at ?? t.created_at)}</p>
                      </div>
                      {t.last_reply_by === "client" ? <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-400">Needs reply</span> : <Badge status={t.status} />}
                      <ChevronRight className="size-4 shrink-0 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
        {canInvoice && (
          <Panel title="Unpaid invoices" action={<Link href="/admin/invoices" className="text-xs text-muted hover:text-ink">All invoices</Link>}>
            {unpaid.length === 0 ? <Empty>Everything is paid.</Empty> : (
              <ul className="divide-y divide-line">
                {unpaid.slice(0, 8).map((i) => (
                  <li key={i.id}>
                    <Link href={`/admin/invoices/${i.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-ink/[0.02]">
                      {i.displayStatus === "overdue" && <AlertTriangle className="size-4 shrink-0 text-red-400" />}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{i.company}</p>
                        <p className="text-xs text-muted">{i.number} · due {date(i.due_date)}</p>
                      </div>
                      <span className="text-sm font-medium tabular-nums">{money(i.balance, i.currency)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}
