"use client";

import { useActionState } from "react";
import { recordPayment } from "../../actions";
import { btnPrimary } from "@/components/app/styles";

export function PaymentForm({ invoiceId, balance, today }: { invoiceId: number; balance: number; today: string }) {
  const [state, action, pending] = useActionState(recordPayment, null);
  return (
    <form action={action} className="space-y-3 p-5" key={balance}>
      <input type="hidden" name="invoice_id" value={invoiceId} />
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Amount</label><input name="amount" inputMode="decimal" defaultValue={(balance / 100).toFixed(2)} className="input" /></div>
        <div><label className="label">Date</label><input type="date" name="paid_at" defaultValue={today} className="input" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Method</label>
          <select name="method" className="input">
            {["bKash (manual)", "Nagad (manual)", "Rocket (manual)", "Bank transfer", "Cash", "ZiniPay", "Other"].map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div><label className="label">Reference</label><input name="reference" className="input" placeholder="Txn ID" /></div>
      </div>
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state?.ok && <p className="text-sm text-emerald-400">Payment recorded.</p>}
      <button disabled={pending} className={`${btnPrimary} w-full justify-center`}>Record payment</button>
    </form>
  );
}
