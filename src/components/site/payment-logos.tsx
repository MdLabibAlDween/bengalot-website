/* eslint-disable @next/next/no-img-element -- small static brand files, served as-is */
import { cx } from "@/lib/format";

/**
 * Official payment brand logos (downloaded from each brand's own website — see public/payments).
 * Shown on white tiles so every brand colour stays readable in dark and light themes.
 * Logos are used unaltered, as the brands' guidelines ask.
 */
export const PAYMENT_LOGOS = [
  { name: "bKash", src: "/payments/bkash.svg", w: 88, h: 40 },
  { name: "Nagad", src: "/payments/nagad.png", w: 2400, h: 1086 },
  { name: "Rocket", src: "/payments/rocket.png", w: 278, h: 86 },
  { name: "Visa", src: "/payments/visa.png", w: 208, h: 68 },
  { name: "Mastercard", src: "/payments/mastercard.svg", w: 131, h: 87 },
] as const;

export function PaymentLogos({ className, tileClass, size = "md" }: { className?: string; tileClass?: string; size?: "sm" | "md" }) {
  const tile = size === "sm" ? "h-9 px-2.5" : "h-12 px-3";
  const logo = size === "sm" ? "h-5" : "h-7"; // fixed height (an SVG with only a viewBox has no size of its own)
  return (
    <ul className={cx("flex flex-wrap items-center gap-2", className)} aria-label="Accepted payment methods">
      {PAYMENT_LOGOS.map((p) => (
        <li key={p.name} className={cx("grid place-items-center rounded-xl bg-white shadow-sm ring-1 ring-black/5", tile, tileClass)} title={p.name}>
          <img src={p.src} alt={p.name} width={p.w} height={p.h} loading="lazy" decoding="async" className={cx("w-auto object-contain", logo)} style={{ maxWidth: size === "sm" ? 64 : 84 }} />
        </li>
      ))}
    </ul>
  );
}
