"use client";

import { useActionState } from "react";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { payWithZiniPay } from "../../actions";

const methods = ["bKash", "Nagad", "Rocket", "Upay", "Cards"];

export function PayForm({ invoiceId, amount, amountBdt, testMode }: { invoiceId: number; amount: string; amountBdt: string | null; testMode: boolean }) {
  const [state, action, pending] = useActionState(payWithZiniPay, null);
  return (
    <form action={action} className="space-y-4 p-5">
      <input type="hidden" name="invoice_id" value={invoiceId} />
      <div className="rounded-xl border border-line bg-ink/[0.02] p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">ZiniPay</span>
          <span className="flex items-center gap-1 text-xs text-emerald-400"><ShieldCheck className="size-3.5" /> Secure checkout</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {methods.map((m) => <span key={m} className="rounded-md bg-ink/[0.06] px-2 py-0.5 text-xs text-muted">{m}</span>)}
        </div>
        {amountBdt && <p className="mt-3 text-xs text-muted">You&apos;ll be charged <span className="text-ink">{amountBdt}</span> (converted to BDT).</p>}
      </div>
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button disabled={pending} className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-bg transition hover:opacity-90 disabled:opacity-60">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />} Pay {amount} with ZiniPay
      </button>
      {testMode && <p className="text-center text-xs text-amber-300/80">Test mode — no ZiniPay key set, no real money is charged.</p>}
    </form>
  );
}
