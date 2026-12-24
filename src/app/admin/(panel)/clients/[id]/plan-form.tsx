"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { startClientPlan } from "../../subscriptions/actions";
import { btnPrimary } from "@/components/app/styles";
import { cx } from "@/lib/format";

/** Start the monthly hosting + maintenance plan for a client. */
export function PlanForm({ clientId, tiers, today }: { clientId: number; tiers: { name: string; amount: number }[]; today: string }) {
  const [state, action, pending] = useActionState(startClientPlan, null);
  const [tier, setTier] = useState(0);
  const [amount, setAmount] = useState(String(tiers[0]?.amount ?? ""));
  return (
    <form action={action} className="space-y-4 p-5">
      <input type="hidden" name="client_id" value={clientId} />
      <input type="hidden" name="tier" value={tiers[tier]?.name ?? ""} />
      <div className="grid gap-2 sm:grid-cols-3">
        {tiers.map((t, i) => (
          <button
            key={t.name}
            type="button"
            aria-pressed={tier === i}
            onClick={() => { setTier(i); setAmount(String(t.amount)); }}
            className={cx("rounded-xl border px-3 py-2.5 text-left text-sm transition", tier === i ? "border-brand bg-brand/10" : "border-line hover:border-ink/20")}
          >
            <span className="block font-medium">{t.name}</span>
            <span className="block text-xs text-muted">৳{t.amount.toLocaleString("en-IN")}/month</span>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label className="label" htmlFor="plan-for">Website or project</label><input id="plan-for" name="for" maxLength={100} placeholder="e.g. example.com" className="input" /></div>
        <div><label className="label" htmlFor="plan-amount">Monthly price (৳)</label><input id="plan-amount" name="amount" inputMode="decimal" required value={amount} onChange={(e) => setAmount(e.target.value)} className="input" /></div>
        <div><label className="label" htmlFor="plan-start">Starts on</label><input id="plan-start" name="start_date" type="date" required defaultValue={today} className="input" /></div>
      </div>
      {state?.error && <p className="text-sm text-red-400" role="alert">{state.error}</p>}
      <button disabled={pending} className={btnPrimary}>{pending && <Loader2 className="size-4 animate-spin" />} Start plan & create first bill</button>
    </form>
  );
}
