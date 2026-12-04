import type { InvoiceFull } from "@/lib/invoices";
import { date, money } from "@/lib/format";
import { agencySettings } from "@/lib/i18n-server";

/** Paper-style invoice used on screen and for print / PDF. */
export function InvoiceDocument({ inv }: { inv: InvoiceFull }) {
  const company = { name: "Bengalot Software Agency", ...agencySettings() };
  const m = (c: number) => money(c, inv.currency);
  const stamp: Record<string, string> = { paid: "PAID", overdue: "OVERDUE", void: "VOID", partial: "PARTIALLY PAID", draft: "DRAFT" };
  return (
    <div className="rounded-2xl bg-white p-8 text-[#0b0d12] shadow-2xl sm:p-12 print:rounded-none print:p-0 print:shadow-none">
      <div className="flex flex-col justify-between gap-8 sm:flex-row">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wordmark-dark.svg" alt="Bengalot" width={192} height={48} className="h-10 w-auto" />
          <p className="mt-1 text-sm font-medium">{company.name}</p>
          <p className="mt-3 text-sm text-gray-500">{company.address}<br />{company.email} · {company.phone}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-3xl font-semibold tracking-tight">Invoice</p>
          <p className="mt-1 font-mono text-sm text-gray-500">{inv.number}</p>
          {stamp[inv.displayStatus] && (
            <span
              data-s={inv.displayStatus}
              className="mt-3 inline-block -rotate-3 rounded-md border-2 border-current px-2.5 py-0.5 text-xs font-bold tracking-widest text-violet-600 data-[s=overdue]:text-red-600 data-[s=paid]:text-emerald-600 data-[s=void]:text-gray-400"
            >
              {stamp[inv.displayStatus]}
            </span>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-6 border-y border-gray-200 py-6 text-sm sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Bill to</p>
          <p className="mt-2 font-medium">{inv.company}</p>
          <p className="text-gray-500">{inv.contact_name}<br />{inv.email}{inv.address && <><br />{inv.address}</>}{inv.country && <><br />{inv.country}</>}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Issued</p>
          <p className="mt-2">{date(inv.issue_date)}</p>
          <p className="mt-3 text-xs font-medium uppercase tracking-wider text-gray-400">Due</p>
          <p className="mt-2">{date(inv.due_date)}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Amount due</p>
          <p className="mt-2 text-2xl font-semibold">{m(inv.balance)}</p>
          {inv.project_name && <p className="mt-1 text-gray-500">{inv.project_name}</p>}
        </div>
      </div>

      <table className="mt-8 w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wider text-gray-400">
            <th className="pb-3 font-medium">Description</th>
            <th className="pb-3 text-right font-medium">Qty</th>
            <th className="pb-3 text-right font-medium">Unit price</th>
            <th className="pb-3 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {inv.items.map((it) => (
            <tr key={it.id} className="border-b border-gray-100">
              <td className="py-3.5 pr-4">{it.description}</td>
              <td className="py-3.5 text-right tabular-nums">{it.quantity}</td>
              <td className="py-3.5 text-right tabular-nums">{m(it.unit_cents)}</td>
              <td className="py-3.5 text-right tabular-nums">{m(Math.round(it.quantity * it.unit_cents))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 flex justify-end">
        <dl className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-gray-500">Subtotal</dt><dd className="tabular-nums">{m(inv.subtotal)}</dd></div>
          {inv.discount_cents > 0 && <div className="flex justify-between"><dt className="text-gray-500">Discount</dt><dd className="tabular-nums">− {m(inv.discount_cents)}</dd></div>}
          {inv.tax_rate > 0 && <div className="flex justify-between"><dt className="text-gray-500">Tax ({inv.tax_rate}%)</dt><dd className="tabular-nums">{m(inv.tax)}</dd></div>}
          <div className="flex justify-between border-t border-gray-200 pt-2 font-semibold"><dt>Total</dt><dd className="tabular-nums">{m(inv.total)}</dd></div>
          {inv.paid > 0 && <div className="flex justify-between text-emerald-600"><dt>Paid</dt><dd className="tabular-nums">− {m(inv.paid)}</dd></div>}
          <div className="flex justify-between rounded-lg bg-gray-50 px-3 py-2 text-base font-semibold"><dt>Balance due</dt><dd className="tabular-nums">{m(inv.balance)}</dd></div>
        </dl>
      </div>

      {inv.notes && <p className="mt-10 text-sm text-gray-600">{inv.notes}</p>}
      <div className="mt-10 border-t border-gray-200 pt-6 text-xs text-gray-400">
        Pay online from your client portal with ZiniPay (bKash, Nagad, Rocket, cards). Outside Bangladesh? Pay by bank transfer — email {company.supportEmail} quoting {inv.number}. Questions? {company.email}
      </div>
    </div>
  );
}
