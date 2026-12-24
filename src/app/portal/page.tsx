import Link from "next/link";
import { ArrowRight, ChevronRight, LifeBuoy } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, Stat, btnPrimary, btnSecondary } from "@/components/app/shell";
import { MoneyTotal, sumByCurrency } from "@/components/app/money";
import { get } from "@/lib/db";
import { requireClient } from "@/lib/auth";
import { listInvoices } from "@/lib/invoices";
import { clientCode, date, money } from "@/lib/format";
import { clientPlans } from "@/lib/plans";
import { listTickets } from "@/lib/tickets";

export default async function PortalHome() {
  const s = await requireClient();
  const client = get<{ company: string }>("SELECT company FROM clients WHERE id = ?", s.clientId)!;
  const plans = clientPlans(s.clientId!);
  const active = plans.filter((p) => p.status === "active");
  const nextBill = active.map((p) => p.next_bill_date).sort()[0];
  const unpaid = listInvoices(s.clientId).filter((i) => ["sent", "partial", "overdue"].includes(i.displayStatus));
  const due = <MoneyTotal totals={sumByCurrency(unpaid.map((i) => ({ cents: i.balance, currency: i.currency })))} />;
  const tickets = listTickets({ clientId: s.clientId! });
  const open = tickets.filter((t) => ["open", "in_progress"].includes(t.status)).length;

  return (
    <>
      <PageHeader
        title={`Welcome back, ${s.name.split(" ")[0]}`}
        desc={`${client.company} · Client ID ${clientCode(s.clientId!)}`}
        actions={<Link href="/portal/support" className={btnPrimary}><LifeBuoy className="size-4" /> Get support</Link>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Open tickets" value={String(open)} hint="We usually reply within a few hours" />
        <Stat label="Balance due" value={due} hint={`${unpaid.length} unpaid bill${unpaid.length === 1 ? "" : "s"}`} />
        <Stat label="Next bill" value={nextBill ? date(nextBill) : "—"} hint={active.length ? "Hosting + maintenance" : "No active plan"} />
      </div>

      {unpaid.length > 0 && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand/30 bg-brand/[0.07] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium">You have {unpaid.length} unpaid bill{unpaid.length > 1 ? "s" : ""}</p>
            <p className="text-sm text-muted">Pay securely online with ZiniPay: bKash, Nagad, Rocket or card.</p>
          </div>
          <Link href="/portal/invoices" className={btnPrimary}>View & pay <ArrowRight className="size-4" /></Link>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Your plan">
          {plans.length === 0 ? <Empty>No active plan. Message us on WhatsApp to start one.</Empty> : (
            <ul className="divide-y divide-line">
              {plans.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted">{money(p.amount_cents, p.currency)} per month{p.status === "active" ? ` · next bill ${date(p.next_bill_date)}` : ""}</p>
                  </div>
                  <Badge status={p.status === "active" ? "paid" : "on_hold"}>{p.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Recent tickets" action={<Link href="/portal/support" className="text-xs text-muted hover:text-ink">All tickets</Link>}>
          {tickets.length === 0 ? (
            <div className="p-5 text-sm text-muted">
              <p>Something not working, or need a change? Tell us and we&apos;ll reply in the ticket.</p>
              <Link href="/portal/support" className={`${btnSecondary} mt-4`}>Open a ticket</Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {tickets.slice(0, 5).map((t) => (
                <li key={t.id}>
                  <Link href={`/portal/support/${t.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-ink/[0.02]">
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{t.subject}</p><p className="text-xs text-muted">Updated {date(t.updated_at ?? t.created_at)}</p></div>
                    <Badge status={t.status} />
                    <ChevronRight className="size-4 shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
