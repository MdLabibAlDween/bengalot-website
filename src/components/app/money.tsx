import { money } from "@/lib/format";

export type CurrencyTotal = { cents: number; currency?: string | null };

/**
 * Sum minor units per currency. Never adds cents from different currencies
 * together — mixed totals are kept side by side instead.
 */
export function sumByCurrency(rows: CurrencyTotal[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    const cur = r.currency || "BDT";
    out[cur] = (out[cur] ?? 0) + (Number(r.cents) || 0);
  }
  return out;
}

/** Render one amount per currency, e.g. "৳1,500 · $149.00". Zero totals are hidden. */
export function MoneyTotal({ totals, empty = "—", className }: { totals: Record<string, number> | CurrencyTotal[]; empty?: string; className?: string }) {
  const map = Array.isArray(totals) ? sumByCurrency(totals) : totals;
  const entries = Object.entries(map).filter(([, v]) => v !== 0);
  if (entries.length === 0) return <span className={className}>{empty}</span>;
  return <span className={className}>{entries.map(([cur, v]) => money(v, cur)).join(" · ")}</span>;
}
