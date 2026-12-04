"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cx } from "@/lib/format";
import { useI18n } from "./i18n-provider";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.91 9.91 0 0 0 12.04 2Zm5.8 14.16c-.24.68-1.42 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.82s.7-2 .95-2.27c.25-.27.54-.34.72-.34l.52.01c.17.01.39-.06.61.47.24.55.79 1.9.86 2.04.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.28-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.21 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.33Z" />
    </svg>
  );
}

/** `withChat`: Tawk.to live chat is on (its bubble takes the corner) — WhatsApp sits beside it, without our own greeting bubble. */
export function FloatingWhatsApp({ withChat = false }: { withChat?: boolean }) {
  const path = usePathname();
  const { t, wa } = useI18n();
  const [hint, setHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setHint(true), 6000);
    return () => clearTimeout(id);
  }, []);
  // hide the speech bubble while the footer is on screen so it never covers the footer links
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => setAtFooter(e.isIntersecting), { rootMargin: "0px 0px -40px 0px" });
    io.observe(footer);
    return () => io.disconnect();
  }, [path]);
  const m = path.match(/\/services\/([\w-]+)/);
  const svcShort = m ? t(`svc.${m[1]}.short`) : null;
  const msg = svcShort && !svcShort.startsWith("svc.") ? t("wa.quote", { service: svcShort }) : t("wa.default");
  return (
    <div className={cx("floating-wa fixed bottom-6 z-40 flex items-end gap-3 transition-opacity duration-200 sm:bottom-8", withChat ? "right-[92px] sm:right-[152px]" : "right-5")}>
      {hint && !dismissed && !atFooter && !withChat && (
        <div className="fade-up relative hidden max-w-60 rounded-2xl rounded-br-sm border border-line bg-surface/95 p-4 text-sm shadow-2xl backdrop-blur sm:block">
          <button onClick={() => setDismissed(true)} className="absolute right-2 top-2 text-muted hover:text-ink" aria-label="Dismiss"><X className="size-3.5" /></button>
          <p className="font-medium">{t("wa.hintTitle")}</p>
          <p className="mt-1 text-xs text-muted">{t("wa.hintBody")}</p>
        </div>
      )}
      <a
        href={wa(msg)}
        target="_blank"
        rel="noreferrer"
        aria-label={t("wa.aria")}
        className="group relative grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_40px_-8px_rgba(37,211,102,0.7)] transition hover:scale-105"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20" />
        <WhatsAppIcon className="relative size-7" />
      </a>
    </div>
  );
}

/** Green WhatsApp CTA. `text` is the pre-filled message; `label` defaults to "Get a quote on WhatsApp". */
export function WhatsAppButton({ text, label, size = "md", className }: { text?: string; label?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const { t, wa } = useI18n();
  return (
    <a
      href={wa(text ?? t("wa.default"))}
      target="_blank"
      rel="noreferrer"
      className={cx(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25D366] font-medium text-[#04210f] transition hover:bg-[#2ee072] shadow-[0_8px_30px_-10px_rgba(37,211,102,0.8)]",
        size === "sm" ? "h-9 px-4 text-sm" : size === "lg" ? "h-12 px-7 text-[0.95rem]" : "h-11 px-5 text-sm",
        className,
      )}
    >
      <WhatsAppIcon className="size-5" /> {label ?? t("common.getQuoteWa")}
    </a>
  );
}

/** Plain anchor to WhatsApp (for custom-styled links). */
export function WaLink({ text, className, children }: { text?: string; className?: string; children: React.ReactNode }) {
  const { t, wa } = useI18n();
  return <a href={wa(text ?? t("wa.default"))} target="_blank" rel="noreferrer" className={className}>{children}</a>;
}
