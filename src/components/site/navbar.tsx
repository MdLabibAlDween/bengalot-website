"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Languages, UserRound, X, Globe, Smartphone, Layers, Terminal, Bot, Send, ShoppingCart, Sparkles, Monitor, Plug, PenTool, Server, Store } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cx } from "@/lib/format";
import { switchHref } from "@/lib/i18n";
import { services } from "@/lib/content";
import { WhatsAppIcon } from "./whatsapp";
import { CursorToggle } from "./cursor-toggle";
import { useI18n } from "./i18n-provider";

const icons: Record<string, React.ComponentType<{ className?: string }>> = { Globe, Smartphone, Layers, Terminal, Bot, Send, ShoppingCart, Sparkles, Monitor, Plug, PenTool, Server };

function LangSwitch({ className, tabIndex }: { className?: string; tabIndex?: number }) {
  const { t, lang } = useI18n();
  const pathname = usePathname();
  return (
    <Link href={switchHref(lang, pathname)} hrefLang={lang === "bn" ? "en" : "bn"} aria-label={t("nav.switchLabel")} title={t("nav.switchLabel")} className={className} tabIndex={tabIndex}>
      <Languages className="size-4" /> <span>{t("nav.switchTo")}</span>
    </Link>
  );
}

/** Animated hamburger: three lines that morph into an X. */
function Burger({ open }: { open: boolean }) {
  return (
    <span className="relative block h-3.5 w-5" aria-hidden>
      <span className={cx("absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current transition-all duration-300", open && "top-1.5 rotate-45")} />
      <span className={cx("absolute left-0 top-1.5 h-0.5 w-3.5 rounded-full bg-current transition-all duration-300", open && "w-0 opacity-0")} />
      <span className={cx("absolute left-0 top-3 h-0.5 w-5 rounded-full bg-current transition-all duration-300", open && "top-1.5 -rotate-45")} />
    </span>
  );
}

/**
 * Floating "capsule" navigation.
 * - Desktop (lg+): inline links with a gliding hover pill + a Services mega menu.
 * - Mobile / tablet (< lg): menu button that opens a drawer sliding in from the left.
 */
export function Navbar() {
  const { t, href, wa } = useI18n();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const progressBar = useRef<HTMLSpanElement>(null);
  const scrollMax = useRef(1);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const pill = useRef<HTMLSpanElement>(null);
  const [prevPath, setPrevPath] = useState(pathname);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const megaTimer = useRef<number | undefined>(undefined);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(false);
    setMega(false);
  }

  const openMega = useCallback(() => {
    window.clearTimeout(megaTimer.current);
    setMega(true);
  }, []);
  const closeMega = useCallback((delay = 140) => {
    window.clearTimeout(megaTimer.current);
    megaTimer.current = window.setTimeout(() => setMega(false), delay);
  }, []);

  // Drive the hover pill with direct DOM writes so hovering never re-renders the whole navbar.
  const moveTo = (el: HTMLElement) => {
    const p = pill.current;
    if (!p) return;
    p.style.left = `${el.offsetLeft}px`;
    p.style.width = `${el.offsetWidth}px`;
    p.style.opacity = "1";
  };
  const hidePill = () => {
    if (pill.current) pill.current.style.opacity = "0";
  };

  // while the mega menu or the drawer is open, tell the floating WhatsApp / Tawk buttons to step aside
  useEffect(() => {
    const covering = mega || open;
    document.documentElement.toggleAttribute("data-menu-open", covering);
    window.dispatchEvent(new CustomEvent("bengalot:menu", { detail: covering }));
  }, [mega, open]);

  // mega menu: Escape, scrolling, or a click outside closes it
  useEffect(() => {
    if (!mega) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    const scroll = () => setMega(false);
    const down = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-mega]")) setMega(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointerdown", down);
    };
  }, [mega]);

  // drawer: lock page scroll, Escape closes, focus moves into the drawer and back;
  // it also closes itself if the window grows to desktop width
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const wide = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", key);
    mq.addEventListener("change", wide);
    const f = window.setTimeout(() => closeBtn.current?.focus(), 80);
    const trigger = menuBtn.current;
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
      mq.removeEventListener("change", wide);
      window.clearTimeout(f);
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  // Scroll handling, kept cheap: at most one update per frame, the progress line is written
  // straight to the DOM (no React re-render), and `scrolled` only flips when it actually changes
  // — with a small dead zone so it can't flicker around the threshold.
  useEffect(() => {
    let frame = 0;
    let shrunk = false;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (progressBar.current) progressBar.current.style.transform = `scaleX(${scrollMax.current > 0 ? Math.min(1, y / scrollMax.current) : 0})`;
      const next = shrunk ? y > 12 : y > 24;
      if (next !== shrunk) {
        shrunk = next;
        setScrolled(next);
      }
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      scrollMax.current = document.documentElement.scrollHeight - window.innerHeight;
      on();
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Recalculate the scroll maximum after client-side navigation changes page height.
  useEffect(() => {
    scrollMax.current = document.documentElement.scrollHeight - window.innerHeight;
  }, [pathname]);

  const bare = pathname.replace(/^\/bn(?=\/|$)/, "") || "/";
  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/products", label: t("nav.products") },
    { href: "/services", label: t("nav.services") },
    { href: "/work", label: t("nav.work") },
    { href: "/process", label: t("nav.process") },
    { href: "/pricing", label: t("nav.pricing") },
    { href: "/about", label: t("nav.about") },
    { href: "/blog", label: t("nav.blog") },
    { href: "/contact", label: t("nav.contact") },
  ];
  const desktop = links.filter((l) => ["/work", "/process", "/pricing", "/about"].includes(l.href));
  const isActive = (h: string) => (h === "/" ? bare === "/" : bare.startsWith(h));
  const ti = open ? 0 : -1;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4">
      <div className={cx("pointer-events-auto relative w-full transition-[max-width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", scrolled ? "max-w-6xl" : "max-w-7xl")}>
        <div className="nav-capsule relative rounded-full p-px">
          <nav
            className={cx(
              "relative z-[1] flex items-center gap-2 overflow-hidden rounded-full bg-surface/[0.98] pl-2 pr-1.5 transition-[height] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] sm:pl-2.5 lg:pl-5",
              scrolled ? "h-14" : "h-16",
            )}
          >
            {/* mobile / tablet: drawer trigger */}
            <button
              ref={menuBtn}
              onClick={() => setOpen(true)}
              aria-label={t("nav.menu")}
              aria-expanded={open}
              aria-controls="site-drawer"
              className="group flex h-11 shrink-0 items-center gap-2.5 rounded-full px-3 text-sm font-medium text-ink transition hover:bg-ink/[0.06] lg:hidden"
            >
              <Burger open={open} />
              <span className="hidden sm:inline">{t("nav.menuShort")}</span>
            </button>
            <span aria-hidden className="hidden h-6 w-px bg-line sm:block lg:hidden" />
            <Link href={href("/")} aria-label="Bengalot home" className="ml-1 mr-auto shrink-0 lg:ml-0 lg:mr-0">
              <Logo className={cx("w-auto transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", scrolled ? "h-7" : "h-8")} />
            </Link>

            {/* desktop: inline links with a gliding hover pill */}
            <div
              ref={track}
              onMouseLeave={hidePill}
              className="relative mx-auto hidden items-center lg:flex"
            >
              <span
                ref={pill}
                aria-hidden
                className="nav-pill absolute top-1/2 h-9 -translate-y-1/2 rounded-full bg-ink/[0.07] opacity-0 transition-[left,width,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
                style={{ left: 0, width: 0 }}
              />
              <Link
                href={href("/products")}
                onMouseEnter={(e) => moveTo(e.currentTarget)}
                onFocus={(e) => moveTo(e.currentTarget)}
                className={cx("relative z-[1] flex h-9 items-center whitespace-nowrap rounded-full px-3 text-sm transition xl:px-3.5", isActive("/products") ? "text-ink" : "text-muted hover:text-ink")}
              >
                {t("nav.products")}
                {isActive("/products") && <span aria-hidden className="absolute inset-x-3.5 -bottom-0.5 h-px bg-gradient-to-r from-brand to-brand-2" />}
              </Link>
              <button
                type="button"
                data-mega
                aria-expanded={mega}
                aria-haspopup="true"
                aria-controls="mega-menu"
                onMouseEnter={(e) => {
                  moveTo(e.currentTarget);
                  openMega();
                }}
                onMouseLeave={() => closeMega()}
                onFocus={(e) => moveTo(e.currentTarget)}
                onClick={() => setMega((m) => !m)}
                className={cx("relative z-[1] flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-3 xl:px-3.5 text-sm transition", mega || isActive("/services") ? "text-ink" : "text-muted hover:text-ink")}
              >
                {t("nav.services")}
                <ChevronDown className={cx("size-3.5 transition-transform duration-300", mega && "rotate-180")} />
              </button>
              {desktop.map((l) => (
                <Link
                  key={l.href}
                  href={href(l.href)}
                  onMouseEnter={(e) => moveTo(e.currentTarget)}
                  onFocus={(e) => moveTo(e.currentTarget)}
                  className={cx("relative z-[1] h-9 items-center whitespace-nowrap rounded-full px-3 text-sm transition xl:px-3.5", ["/process", "/about"].includes(l.href) ? "hidden xl:flex" : "flex" /* no room on small laptops; both stay in the footer */, isActive(l.href) ? "text-ink" : "text-muted hover:text-ink")}
                >
                  {l.label}
                  {isActive(l.href) && <span aria-hidden className="absolute inset-x-3.5 -bottom-0.5 h-px bg-gradient-to-r from-brand to-brand-2" />}
                </Link>
              ))}
            </div>

            {/* quick actions */}
            <div className="flex items-center gap-1">
              <div className="hidden h-10 items-center rounded-full border border-line bg-ink/[0.03] px-[3px] sm:flex">
                <ThemeToggle small className="border-0 hover:bg-ink/[0.06]" />
                <CursorToggle small />
                <LangSwitch className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm text-muted transition hover:bg-ink/[0.06] hover:text-ink" />
                <span aria-hidden className="mx-0.5 h-5 w-px bg-line" />
                <a href={wa(t("wa.default"))} target="_blank" rel="noreferrer" aria-label={t("wa.aria")} title={t("wa.aria")} className="grid size-8 shrink-0 place-items-center rounded-full text-[#25D366] transition hover:bg-[#25D366]/10">
                  <WhatsAppIcon className="size-[18px]" />
                </a>
              </div>
              <Link
                href="/login"
                aria-label={t("nav.login")}
                title={t("nav.login")}
                className={cx("group hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-brand/40 bg-brand/10 px-2 text-sm font-medium text-ink transition-all duration-500 hover:border-brand hover:bg-brand/20 sm:inline-flex", !scrolled && "xl:pr-4")}
              >
                <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-2 text-white shadow-[0_0_14px_-2px_var(--brand)]">
                  <UserRound className="size-3.5" strokeWidth={2.5} />
                </span>
                {/* the shrunk bar has less room, so the label folds away and the icon stays */}
                <span className={cx("hidden overflow-hidden transition-[max-width,opacity,margin] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] xl:inline-block", scrolled ? "-ml-2 max-w-0 opacity-0" : "max-w-40 opacity-100")}>{t("nav.login")}</span>
              </Link>
              <Link href={href("/contact")} className="nav-cta group hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-5 text-sm font-medium text-bg transition hover:opacity-90 md:inline-flex">
                {t("nav.start")} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* reading progress */}
            <span ref={progressBar} aria-hidden className="absolute inset-x-6 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-brand via-brand-2 to-brand will-change-transform" />
          </nav>
        </div>

        {/* ---------- desktop mega menu (outside the blurred capsule so nothing clips it) ---------- */}
        <div className="pointer-events-none absolute inset-x-0 top-full hidden justify-center pt-3 lg:flex">
          <div
            id="mega-menu"
            data-mega
            onMouseEnter={openMega}
            onMouseLeave={() => closeMega()}
            className={cx(
              "w-full max-w-5xl origin-top overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55)] transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]",
              mega ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "invisible -translate-y-2 scale-[0.98] opacity-0",
            )}
          >
            <div className="grid grid-cols-[minmax(0,1fr)_280px]">
              <div className="p-3">
                <div className="grid grid-cols-3 gap-1">
                  {services.map((sv) => {
                    const I = icons[sv.icon];
                    return (
                      <Link
                        key={sv.slug}
                        href={href(`/services/${sv.slug}`)}
                        tabIndex={mega ? 0 : -1}
                        className="group flex min-w-0 items-start gap-3 rounded-2xl p-3 transition hover:bg-ink/[0.045]"
                      >
                        <span className={cx("grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20 transition group-hover:scale-105", sv.accent)}>
                          <I className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">{t(`svc.${sv.slug}.short`)}</span>
                          <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted">{t(`svc.${sv.slug}.tagline`)}</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div className="relative flex flex-col justify-between overflow-hidden border-l border-line bg-ink/[0.025] p-6">
                <div aria-hidden className="absolute -right-16 -top-16 size-48 rounded-full bg-brand/20 blur-3xl" />
                <div className="relative">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand">{t("nav.megaEyebrow")}</p>
                  <p className="mt-3 text-lg font-semibold leading-snug tracking-tight">{t("nav.megaTitle")}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t("nav.megaBody")}</p>
                </div>
                <div className="relative mt-6 grid gap-2">
                  <a href={wa(t("wa.default"))} target="_blank" rel="noreferrer" tabIndex={mega ? 0 : -1} className="flex h-10 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-medium text-[#04210f] transition hover:brightness-105">
                    <WhatsAppIcon className="size-4" /> {t("common.quoteOnWa")}
                  </a>
                  <Link href={href("/services")} tabIndex={mega ? 0 : -1} className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-line px-4 text-sm transition hover:bg-ink/[0.05]">
                    {t("nav.allServices")} <ArrowUpRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- left side drawer (mobile + tablet only) ---------- */}
      <div className={cx("fixed inset-0 z-[60] lg:hidden", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={cx("absolute inset-0 bg-black/55 backdrop-blur-[3px] transition-opacity duration-300", open ? "opacity-100" : "opacity-0")} />
        <aside
          id="site-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={t("nav.menu")}
          className={cx(
            "absolute inset-y-0 left-0 flex w-[88%] max-w-[360px] flex-col border-r border-line bg-surface shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] sm:max-w-[440px]",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
            <div className="absolute -left-24 -top-24 size-72 rounded-full bg-brand/15 blur-3xl" />
            <div className="absolute -bottom-24 right-0 size-64 rounded-full bg-brand-2/10 blur-3xl" />
          </div>

          <div className="relative flex items-center justify-between border-b border-line px-4 py-3 sm:px-6">
            <Link href={href("/")} aria-label="Bengalot home" tabIndex={ti}><Logo className="h-8" /></Link>
            <button ref={closeBtn} onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full border border-line hover:bg-ink/[0.06]" aria-label="Close menu" tabIndex={ti}>
              <X className="size-5" />
            </button>
          </div>

          <div className="relative flex items-center gap-1 border-b border-line px-4 py-2.5 sm:px-6">
            <ThemeToggle className="size-9 border-0 hover:bg-ink/[0.06]" />
            <CursorToggle />
            <LangSwitch tabIndex={ti} className="ml-auto flex h-9 items-center justify-center gap-1.5 rounded-full border border-line px-4 text-sm text-muted transition hover:text-ink" />
          </div>

          <nav className="relative min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-4 [scrollbar-width:thin] sm:px-5">
            <Link
              href="/login"
              tabIndex={ti}
              className="mb-3 flex items-center gap-3 rounded-2xl border border-brand/40 bg-gradient-to-r from-brand/15 to-brand-2/10 p-3 transition hover:border-brand"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-2 text-white shadow-[0_0_18px_-4px_var(--brand)]">
                <UserRound className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{t("nav.login")}</span>
                <span className="block truncate text-xs text-muted">{t("nav.loginHint")}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted" />
            </Link>
            <ul className="space-y-0.5">
              {links.map((l, i) => {
                const active = isActive(l.href);
                return (
                  <li key={l.href} className={cx("transition-all duration-500", open ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0")} style={{ transitionDelay: open ? `${80 + i * 35}ms` : "0ms" }}>
                    <Link
                      href={href(l.href)}
                      tabIndex={ti}
                      className={cx("group flex items-center gap-3 rounded-xl px-3 py-2.5 text-lg font-semibold tracking-tight transition sm:text-xl", active ? "bg-brand/10 text-ink" : "text-ink/80 hover:bg-ink/[0.04] hover:text-ink")}
                    >
                      <span className="w-6 font-mono text-[11px] font-normal text-muted">{String(i + 1).padStart(2, "0")}</span>
                      {l.label}
                      {active ? <span className="ml-auto size-1.5 rounded-full bg-brand" /> : <ArrowRight className="ml-auto size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <p className="mb-2 mt-6 px-3 text-xs font-semibold text-muted">{t("nav.products")}</p>
            <Link href={href("/products/digikit")} tabIndex={ti} className={cx("flex items-center gap-3 rounded-xl px-3 py-2 transition", bare === "/products/digikit" ? "bg-brand/10" : "hover:bg-ink/[0.04]")}>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand text-white"><Store className="size-4" /></span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{t("digikit.name")}</span>
              <span className="shrink-0 rounded-full bg-ink/5 px-2 py-0.5 text-xs text-muted">{t("digikit.status")}</span>
            </Link>
            <p className="mb-2 mt-5 px-3 text-xs font-semibold text-muted">{t("nav.services")}</p>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-1 sm:grid-cols-2">
              {services.map((sv) => {
                const I = icons[sv.icon];
                const active = bare === `/services/${sv.slug}`;
                return (
                  <Link key={sv.slug} href={href(`/services/${sv.slug}`)} tabIndex={ti} className={cx("flex items-center gap-3 rounded-xl px-3 py-2 transition", active ? "bg-brand/10" : "hover:bg-ink/[0.04]")}>
                    <span className={cx("grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white", sv.accent)}><I className="size-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{t(`svc.${sv.slug}.short`)}</span>
                      <span className="block truncate text-xs text-muted sm:hidden">{t(`svc.${sv.slug}.tagline`)}</span>
                    </span>
                  </Link>
                );
              })}
            </div>

          </nav>

          <div className="relative grid gap-2 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:grid-cols-2 sm:px-6">
            <a href={wa(t("wa.default"))} target="_blank" rel="noreferrer" tabIndex={ti} className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-medium text-[#04210f]">
              <WhatsAppIcon className="size-5" /> {t("common.quoteOnWa")}
            </a>
            <Link href={href("/contact")} tabIndex={ti} className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-sm font-medium text-bg">
              {t("nav.start")} <ArrowRight className="size-4" />
            </Link>
          </div>
        </aside>
      </div>
    </header>
  );
}
