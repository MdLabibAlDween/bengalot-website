"use client";

import { useActionState, useMemo, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { saveInvoice } from "../actions";
import { btnPrimary, btnSecondary } from "@/components/app/styles";

type Item = { description: string; quantity: number; unit: number };
type Init = {
  id?: number;
  client_id?: number;
  project_id?: number | null;
  issue_date: string;
  due_date: string;
  currency: string;
  tax_rate: number;
  discount: number;
  notes: string;
  items: Item[];
};

const catalogue: Record<string, { description: string; unit: number }[]> = {
  BDT: [
    { description: "Website development — Business package", unit: 20000 },
    { description: "Discord bot — Business package", unit: 18000 },
    { description: "Telegram bot — Business package", unit: 19000 },
    { description: "SaaS MVP — Business package", unit: 26000 },
    { description: "Mobile app — Business package", unit: 25000 },
    { description: "Linux desktop app — Business package", unit: 22000 },
    { description: "Development hours", unit: 4500 },
    { description: "Hosting + maintenance — monthly", unit: 1000 },
  ],
  USD: [
    { description: "Website development — Business package", unit: 1499 },
    { description: "Discord bot — Pro package", unit: 499 },
    { description: "Telegram bot — Business package", unit: 599 },
    { description: "SaaS MVP — milestone payment", unit: 2500 },
    { description: "Mobile app — milestone payment", unit: 2000 },
    { description: "Linux desktop app — Desktop package", unit: 3499 },
    { description: "Development hours", unit: 45 },
    { description: "Hosting + maintenance — monthly", unit: 149 },
  ],
};

export function InvoiceForm({ init, clients, projects }: { init: Init; clients: { id: number; company: string }[]; projects: { id: number; name: string; client_id: number }[] }) {
  const [state, action, pending] = useActionState(saveInvoice, null);
  const [items, setItems] = useState<Item[]>(init.items.length ? init.items : [{ description: "", quantity: 1, unit: 0 }]);
  const [clientId, setClientId] = useState<number | undefined>(init.client_id ?? clients[0]?.id);
  const [tax, setTax] = useState(init.tax_rate);
  const [discount, setDiscount] = useState(init.discount);
  const [currency, setCurrency] = useState(init.currency);
  const catalogueItems = catalogue[currency];

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unit) || 0), 0);
    const taxable = Math.max(0, subtotal - (Number(discount) || 0));
    const t = (taxable * (Number(tax) || 0)) / 100;
    return { subtotal, tax: t, total: taxable + t };
  }, [items, tax, discount]);

  const fmt = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(v);
  const update = (i: number, patch: Partial<Item>) => setItems((arr) => arr.map((it, k) => (k === i ? { ...it, ...patch } : it)));

  return (
    <form action={action} className="space-y-6">
      {init.id && <input type="hidden" name="id" value={init.id} />}
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <div className="grid gap-4 rounded-2xl border border-line bg-surface/60 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label className="label">Client *</label>
          <select name="client_id" value={clientId} onChange={(e) => setClientId(Number(e.target.value))} className="input">
            {clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2" hidden={!projects.some((p) => p.client_id === clientId)}>
          <label className="label">Project</label>
          <select name="project_id" defaultValue={init.project_id ?? ""} className="input">
            <option value="">— None —</option>
            {projects.filter((p) => p.client_id === clientId).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div><label className="label">Issue date</label><input type="date" name="issue_date" defaultValue={init.issue_date} className="input" /></div>
        <div><label className="label">Due date</label><input type="date" name="due_date" defaultValue={init.due_date} className="input" /></div>
        <div>
          <label className="label">Currency</label>
          <select name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className="input">
            {["BDT", "USD", "EUR", "GBP"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="label">Tax rate (%)</label><input type="number" step="0.01" min={0} max={100} name="tax_rate" value={tax} onChange={(e) => setTax(Number(e.target.value))} className="input" /></div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface/60">
        <div className="hidden grid-cols-12 gap-3 border-b border-line px-5 py-3 text-xs font-medium uppercase tracking-wider text-muted sm:grid">
          <span className="col-span-6">Description</span><span className="col-span-2">Qty</span><span className="col-span-2">Unit price</span><span className="col-span-2 text-right">Amount</span>
        </div>
        <div className="divide-y divide-line">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-12 items-center gap-3 px-5 py-3">
              <input value={it.description} onChange={(e) => update(i, { description: e.target.value })} placeholder="Item description" className="input col-span-12 sm:col-span-6" />
              <input type="number" step="0.25" min={0} value={it.quantity} onChange={(e) => update(i, { quantity: Number(e.target.value) })} className="input col-span-4 sm:col-span-2" aria-label="Quantity" />
              <input type="number" step="0.01" min={0} value={it.unit} onChange={(e) => update(i, { unit: Number(e.target.value) })} className="input col-span-4 sm:col-span-2" aria-label="Unit price" />
              <div className="col-span-4 flex items-center justify-end gap-2 sm:col-span-2">
                <span className="text-sm tabular-nums">{fmt((Number(it.quantity) || 0) * (Number(it.unit) || 0))}</span>
                <button type="button" onClick={() => setItems((a) => (a.length > 1 ? a.filter((_, k) => k !== i) : a))} className="text-muted hover:text-red-400" aria-label="Remove line">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
          <button type="button" onClick={() => setItems((a) => [...a, { description: "", quantity: 1, unit: 0 }])} className={btnSecondary}><Plus className="size-4" /> Add line</button>
          {catalogueItems && (
            <select
              className="input !h-9 !w-auto !py-0 text-sm"
              value=""
              onChange={(e) => {
                const c = catalogueItems[Number(e.target.value)];
                if (c) setItems((a) => [...a.filter((x) => x.description || x.unit), { description: c.description, quantity: 1, unit: c.unit }]);
              }}
            >
              <option value="">+ From catalogue…</option>
              {catalogueItems.map((c, i) => <option key={c.description} value={i}>{c.description}</option>)}
            </select>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div><label className="label">Discount ({currency})</label><input type="number" step="0.01" min={0} name="discount" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="input" /></div>
          <div><label className="label">Notes for client</label><textarea name="notes" rows={3} defaultValue={init.notes} className="input" placeholder="Payment terms, bank details, thank-you note…" /></div>
        </div>
        <div className="rounded-2xl border border-line bg-surface/60 p-5">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{fmt(totals.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="tabular-nums">− {fmt(Number(discount) || 0)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Tax ({tax || 0}%)</dt><dd className="tabular-nums">{fmt(totals.tax)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{fmt(totals.total)}</dd></div>
          </dl>
          {state?.error && <p className="mt-4 text-sm text-red-400">{state.error}</p>}
          <button disabled={pending} className={`${btnPrimary} mt-5 w-full justify-center`}>
            {pending && <Loader2 className="size-4 animate-spin" />} {init.id ? "Save draft" : "Create draft invoice"}
          </button>
        </div>
      </div>
    </form>
  );
}
