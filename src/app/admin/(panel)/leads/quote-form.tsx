"use client";

import { useRef } from "react";
import { saveQuote } from "../actions";

/** Log a quote on a lead and open WhatsApp with the quote message ready to send. */
export function QuoteForm({
  id, name, phone, service, amount, currency, note,
}: { id: number; name: string; phone: string | null; service: string; amount?: number; currency?: string; note?: string | null }) {
  const ref = useRef<HTMLFormElement>(null);
  const digits = (phone ?? "").replace(/\D/g, "");
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (!digits || submitter?.value !== "1") return;
    const fd = new FormData(ref.current!);
    const cur = String(fd.get("currency"));
    const amt = Number(String(fd.get("amount")).replace(/[^0-9.]/g, "")) || 0;
    const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(amt);
    const msg = [
      `Hi ${name.split(" ")[0]}! 👋 Here's your quote from Bengalot Software:`,
      ``,
      `📋 ${service}`,
      String(fd.get("note") || "").trim(),
      ``,
      `💰 Price: ${fmt}`,
      `Payment: only 10% advance to start the final project — the rest after you approve the live preview. Pay online via ZiniPay (bKash, Nagad, Rocket, card).`,
      ``,
      `Reply "Confirm" and we'll send the 10% advance invoice and start right away.`,
    ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };
  return (
    <form ref={ref} action={saveQuote} onSubmit={onSubmit} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <div className="flex gap-2">
        <select name="currency" defaultValue={currency ?? "BDT"} className="input !h-8 !w-20 !px-2 !py-0 !text-xs">
          {["BDT", "USD", "EUR", "GBP"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <input name="amount" inputMode="decimal" required placeholder="Quote amount" defaultValue={amount ? String(amount / 100) : ""} className="input !h-8 !py-0 !text-xs" />
      </div>
      <textarea name="note" rows={2} defaultValue={note ?? ""} placeholder="Scope / timeline (e.g. 5 pages, CMS, 2 weeks)" className="input !py-1.5 !text-xs" />
      <div className="flex gap-2">
        <button name="send" value="0" className="flex-1 rounded-lg border border-line py-1.5 text-xs hover:bg-ink/5">Save quote</button>
        {digits ? (
          <button name="send" value="1" className="flex-1 rounded-lg bg-[#25D366] py-1.5 text-xs font-medium text-[#04210f]">Save & send on WhatsApp</button>
        ) : (
          <span className="flex-1 py-1.5 text-center text-[11px] text-muted">No WhatsApp number</span>
        )}
      </div>
    </form>
  );
}
