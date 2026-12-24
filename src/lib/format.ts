export function money(cents: number, currency = "BDT") {
  if (currency === "BDT") {
    const v = cents / 100;
    const s = new Intl.NumberFormat("en-IN", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }).format(Math.abs(v));
    return `${v < 0 ? "-" : ""}৳${s}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function shortMoney(cents: number, currency = "BDT") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(cents / 100);
}

export function date(d?: string | null) {
  if (!d) return "—";
  const dt = new Date(d.length === 10 ? d + "T00:00:00Z" : d.replace(" ", "T") + "Z");
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** The client ID we hand out, e.g. BSA-C0007. Clients can sign in with it. */
export const clientCode = (id: number) => `BSA-C${String(id).padStart(4, "0")}`;

/** "BSA-C0007", "bsa c7" or "C0007" → 7; anything else → null. */
export function parseClientCode(v: string) {
  const m = /^(?:bsa)?[\s-]*c[\s-]*0*(\d{1,9})$/i.exec(v.trim());
  return m ? Number(m[1]) : null;
}
