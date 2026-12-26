"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Globe, Smartphone, Layers, Terminal, Bot, Send, ShoppingCart, Sparkles, Monitor, Plug, PenTool, Server } from "lucide-react";
import { ServiceVisual } from "./mockups";
import { WhatsAppIcon } from "./whatsapp";
import { useI18n } from "./i18n-provider";
import { getServices } from "@/lib/site-data";
import { cx } from "@/lib/format";

const icons: Record<string, React.ComponentType<{ className?: string }>> = { Globe, Smartphone, Layers, Terminal, Bot, Send, ShoppingCart, Sparkles, Monitor, Plug, PenTool, Server };
const ROTATE_MS = 10_000; // how long each service shows in the software building explorer
const heroTabs = ["digikit", "websites", "mobile-apps", "ecommerce", "discord-bots", "saas"];

/** Hero visual: auto-rotating product mockups with tabs. */
export function HeroShowcase() {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((v) => (v + 1) % heroTabs.length), 4200);
    return () => clearInterval(id);
  }, [paused]);
  const slug = heroTabs[i];
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative">
        <div className="absolute -inset-8 rounded-[3rem] bg-[radial-gradient(closest-side,rgba(124,108,255,0.35),transparent)] blur-2xl" />
        <AnimatePresence mode="wait">
          <motion.div key={slug} initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.98 }} transition={{ duration: 0.35 }} className="relative">
            <ServiceVisual slug={slug} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="-mx-3 mt-5 flex gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
        {heroTabs.map((s, k) => (
          <button
            key={s}
            onClick={() => setI(k)}
            className={cx("relative flex shrink-0 items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition", k === i ? "border-ink/20 bg-ink/10 text-ink" : "border-line text-muted hover:text-ink")}
          >
            {s === "digikit" ? t("digikit.short") : t(`svc.${s}.short`)}
            {k === i && !paused && <span key={i} className="absolute bottom-0 left-0 h-0.5 bg-brand-2" style={{ animation: "progress 4.2s linear forwards" }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Services explorer: list + large preview card. */
export function ServiceExplorer() {
  const { t, href, wa } = useI18n();
  const all = useMemo(() => getServices(t), [t]);
  const [active, setActive] = useState(all[0].slug);
  const [paused, setPaused] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const s = all.find((x) => x.slug === active)!;

  // auto-advance to the next service every 10 s (restarts after a click, pauses while hovered)
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => {
      const i = all.findIndex((x) => x.slug === active);
      setActive(all[(i + 1) % all.length].slug);
    }, ROTATE_MS);
    return () => clearTimeout(id);
  }, [active, paused, all]);

  // phones: keep the active tab visible inside the sideways strip (without scrolling the page)
  useEffect(() => {
    const el = strip.current;
    const btn = el?.querySelector<HTMLElement>(`[data-slug="${active}"]`);
    if (!el || !btn || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: btn.offsetLeft - 16, behavior: "smooth" });
  }, [active]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-12" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div ref={strip} className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:col-span-4 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0">
        {all.map((x) => {
          const I = icons[x.icon];
          const on = x.slug === active;
          return (
            <button
              key={x.slug}
              data-slug={x.slug}
              onClick={() => setActive(x.slug)}
              className={cx("group relative flex shrink-0 items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-left transition lg:w-full", on ? "border-ink/15 bg-ink/[0.06]" : "border-transparent hover:bg-ink/[0.03]")}
            >
              {/* 10-second progress line on the active service */}
              {on && (
                <span
                  key={active}
                  aria-hidden
                  className="absolute bottom-0 left-0 h-0.5 bg-brand"
                  style={{ animation: `progress ${ROTATE_MS}ms linear both`, animationPlayState: paused ? "paused" : "running" }}
                />
              )}
              <span className={cx("grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white transition", x.accent, on ? "opacity-100" : "opacity-60 group-hover:opacity-90")}><I className="size-4" /></span>
              <span className="whitespace-nowrap font-medium">{x.short}</span>
              <span className="ml-auto hidden whitespace-nowrap text-xs text-muted lg:inline">{t("common.from")} {x.from}</span>
            </button>
          );
        })}
      </div>
      <div className="lg:col-span-8">
        <AnimatePresence mode="wait">
          <motion.div key={s.slug} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }} className="card overflow-hidden">
            <div className="relative border-b border-line bg-gradient-to-b from-white/[0.03] to-transparent p-6 sm:p-10">
              <div className={cx("absolute inset-0 bg-gradient-to-br opacity-[0.12]", s.accent)} />
              <div className="relative mx-auto max-w-xl"><ServiceVisual slug={s.slug} /></div>
            </div>
            <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-2">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{s.name}</h3>
                <p className="mt-2 text-muted">{s.tagline}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">{s.stack.slice(0, 5).map((x) => <span key={x} className="rounded-md border border-line px-2 py-0.5 font-mono text-xs text-muted">{x}</span>)}</div>
              </div>
              <div>
                <ul className="space-y-2.5 text-sm">
                  {s.features.slice(0, 4).map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-brand-2" />{f}</li>)}
                </ul>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link href={href(`/services/${s.slug}`)} className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-4 text-sm font-medium text-bg">{t("common.explore")} <ArrowRight className="size-4" /></Link>
                  <a href={wa(t("wa.quote", { service: s.short }))} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#25D366]/40 px-4 text-sm text-[#25D366] hover:bg-[#25D366]/10">
                    <WhatsAppIcon className="size-4" /> {t("common.quoteOnWa")}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
