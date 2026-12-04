import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Clock, Printer, XCircle } from "lucide-react";
import { Badge, PageHeader, Panel, btnSecondary } from "@/components/app/shell";
import { InvoiceDocument } from "@/components/app/invoice-document";
import { requireClient } from "@/lib/auth";
import { getInvoice } from "@/lib/invoices";
import { date, money } from "@/lib/format";
import { toBdt, zinipayEnabled } from "@/lib/zinipay";
import { agencySettings } from "@/lib/i18n-server";
import { PaymentLogos } from "@/components/site/payment-logos";
import { PayForm } from "./pay-form";

const notices = {
  paid: { icon: CircleCheck, cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300", text: "Payment received — thank you! Your receipt is listed below." },
  pending: { icon: Clock, cls: "border-amber-500/30 bg-amber-500/10 text-amber-300", text: "We're confirming your payment with ZiniPay. This page will show it as paid once confirmed." },
  failed: { icon: XCircle, cls: "border-red-500/30 bg-red-500/10 text-red-300", text: "The payment didn't go through. You can try again or message us on WhatsApp." },
  cancelled: { icon: XCircle, cls: "border-ink/10 bg-ink/5 text-muted", text: "Payment cancelled. No money was taken." },
} as const;

export default async function PortalInvoice({ params, searchParams }: PageProps<"/portal/invoices/[id]">) {
  const s = await requireClient();
  const inv = getInvoice(Number((await params).id));
  if (!inv || inv.client_id !== s.clientId || inv.status === "draft") notFound();
  const payable = inv.balance > 0 && inv.status !== "void";
  const p = String((await searchParams).payment ?? "") as keyof typeof notices;
  const notice = notices[p];
  let bdt: string | null = null;
  if (payable && inv.currency !== "BDT") {
    try { bdt = money(Math.round(toBdt(inv.balance, inv.currency) * 100), "BDT"); } catch { bdt = null; }
  }
  return (
    <>
      <PageHeader
        title={inv.number}
        desc={`Due ${date(inv.due_date)}`}
        actions={<Link href={`/invoice/${inv.id}`} target="_blank" className={btnSecondary}><Printer className="size-4" /> Download PDF</Link>}
      />
      {notice && (
        <div className={`mb-6 flex items-center gap-3 rounded-xl border p-4 text-sm ${notice.cls}`}>
          <notice.icon className="size-5 shrink-0" /> {notice.text}
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2"><InvoiceDocument inv={inv} /></div>
        <div className="space-y-6">
          <Panel title={payable ? `Pay ${money(inv.balance, inv.currency)}` : "Status"}>
            {payable ? (
              <>
                <PayForm invoiceId={inv.id} amount={money(inv.balance, inv.currency)} amountBdt={bdt} testMode={!zinipayEnabled()} />
                <PaymentLogos size="sm" className="border-t border-line px-5 py-4" />
              </>
            ) : (
              <div className="flex items-center justify-between p-5 text-sm"><span className="text-muted">This invoice is</span><Badge status={inv.displayStatus} /></div>
            )}
          </Panel>
          <Panel title="Payments & receipts">
            {inv.payments.length === 0 ? <p className="p-5 text-sm text-muted">No payments yet.</p> : (
              <ul className="divide-y divide-line">
                {inv.payments.map((pay) => (
                  <li key={pay.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <div><p>{pay.method}</p><p className="text-xs text-muted">{date(pay.paid_at)}{pay.reference ? ` · ${pay.reference}` : ""}</p></div>
                    <span className="tabular-nums text-emerald-400">{money(pay.amount_cents, inv.currency)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          {payable && (
            <Panel title="Paying from outside Bangladesh?">
              <div className="space-y-2 p-5 text-sm text-muted">
                <p>Pay by international bank transfer. Email <a href={`mailto:${agencySettings().supportEmail}?subject=${encodeURIComponent(`Bank transfer — ${inv.number}`)}`} className="font-medium text-brand hover:underline">{agencySettings().supportEmail}</a> with invoice <span className="font-mono text-ink">{inv.number}</span> and we&apos;ll send our bank details.</p>
              </div>
            </Panel>
          )}
          {payable && (
            <Panel title="Questions about this invoice?">
              <div className="space-y-3 p-5 text-sm text-muted">
                <p>Message your project manager on WhatsApp — mention <span className="font-mono text-ink">{inv.number}</span>.</p>
                <a href={agencySettings().wa(`Hi Bengalot, I have a question about invoice ${inv.number}.`)} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#25D366] px-3.5 text-sm font-medium text-[#04210f]">
                  Chat on WhatsApp
                </a>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
