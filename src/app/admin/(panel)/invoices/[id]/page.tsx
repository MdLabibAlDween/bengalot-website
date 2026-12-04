import Link from "next/link";
import { notFound } from "next/navigation";
import { Ban, Pencil, Printer, Send, Trash2 } from "lucide-react";
import { Badge, PageHeader, Panel, btnDanger, btnPrimary, btnSecondary } from "@/components/app/shell";
import { InvoiceDocument } from "@/components/app/invoice-document";
import { getInvoice } from "@/lib/invoices";
import { date, money, today } from "@/lib/format";
import { deleteInvoice, setInvoiceStatus } from "../../actions";
import { requireStaff } from "@/lib/auth";
import { PaymentForm } from "./payment-form";

export default async function InvoiceDetail({ params }: PageProps<"/admin/invoices/[id]">) {
  await requireStaff(["admin", "finance"]);
  const id = Number((await params).id);
  const inv = getInvoice(id);
  if (!inv) notFound();

  const statusBtn = (to: string, label: React.ReactNode, cls: string) => (
    <form action={setInvoiceStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={to} />
      <button className={cls}>{label}</button>
    </form>
  );

  return (
    <>
      <PageHeader
        title={inv.number}
        desc={`${inv.company} · ${money(inv.total, inv.currency)}`}
        actions={
          <>
            <Link href={`/invoice/${id}`} target="_blank" className={btnSecondary}><Printer className="size-4" /> Print / PDF</Link>
            {inv.status === "draft" && <Link href={`/admin/invoices/${id}/edit`} className={btnSecondary}><Pencil className="size-4" /> Edit</Link>}
            {inv.status === "draft" && statusBtn("sent", <><Send className="size-4" /> Mark as sent</>, btnPrimary)}
            {!["paid", "void"].includes(inv.status) && inv.status !== "draft" && inv.payments.length === 0 && statusBtn("void", <><Ban className="size-4" /> Void</>, btnDanger)}
            {inv.status === "void" && statusBtn("draft", "Restore to draft", btnSecondary)}
            {inv.status === "draft" && (
              <form action={deleteInvoice}>
                <input type="hidden" name="id" value={id} />
                <button className={btnDanger}><Trash2 className="size-4" /> Delete</button>
              </form>
            )}
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2"><InvoiceDocument inv={inv} /></div>
        <div className="space-y-6">
          <Panel title="Status">
            <div className="space-y-3 p-5 text-sm">
              <div className="flex justify-between"><span className="text-muted">Status</span><Badge status={inv.displayStatus} /></div>
              <div className="flex justify-between"><span className="text-muted">Total</span><span className="tabular-nums">{money(inv.total, inv.currency)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Paid</span><span className="tabular-nums text-emerald-400">{money(inv.paid, inv.currency)}</span></div>
              <div className="flex justify-between font-medium"><span>Balance</span><span className="tabular-nums">{money(inv.balance, inv.currency)}</span></div>
              {inv.status === "draft" && <p className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-300">Draft — the client can&apos;t see this invoice until you mark it as sent.</p>}
            </div>
          </Panel>
          {inv.balance > 0 && !["draft", "void"].includes(inv.status) && (
            <Panel title="Record a payment"><PaymentForm invoiceId={id} balance={inv.balance} today={today()} /></Panel>
          )}
          <Panel title="Payment history">
            {inv.payments.length === 0 ? <p className="p-5 text-sm text-muted">No payments yet.</p> : (
              <ul className="divide-y divide-line">
                {inv.payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <div><p>{p.method}</p><p className="text-xs text-muted">{date(p.paid_at)}{p.reference ? ` · ${p.reference}` : ""}</p></div>
                    <span className="tabular-nums text-emerald-400">{money(p.amount_cents, inv.currency)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
