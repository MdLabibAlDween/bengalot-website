"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  LayoutDashboard, Inbox, Building2, FolderKanban, FileText, Wallet, LifeBuoy, Users, Settings, CreditCard, Menu, X, PenLine, Mail, UserRound, Images,
} from "lucide-react";
import { cx } from "@/lib/format";

const icons = { LayoutDashboard, Inbox, Building2, FolderKanban, FileText, Wallet, LifeBuoy, Users, Settings, CreditCard, PenLine, Mail, UserRound, Images };
export type NavItem = { href: string; label: string; icon: keyof typeof icons; badge?: number; exact?: boolean };

function Items({ items, onClick }: { items: NavItem[]; onClick?: () => void }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1 px-3">
      {items.map((it) => {
        const I = icons[it.icon];
        const active = it.exact ? path === it.href : path === it.href || path.startsWith(it.href + "/");
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            className={cx(
              "group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition",
              active ? "bg-gradient-to-r from-brand/15 to-transparent font-medium text-ink" : "text-muted hover:bg-ink/[0.04] hover:text-ink",
            )}
          >
            {active && <span aria-hidden className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-brand to-brand-2" />}
            <span
              className={cx(
                "grid size-8 shrink-0 place-items-center rounded-lg transition",
                active
                  ? "bg-gradient-to-br from-brand to-brand-2 text-white shadow-[0_6px_16px_-6px_var(--brand)]"
                  : "border border-line bg-ink/[0.03] group-hover:border-ink/20 group-hover:text-ink",
              )}
            >
              <I className="size-4" />
            </span>
            {it.label}
            {!!it.badge && (
              <span className="ml-auto flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-400">
                <span className="size-1.5 animate-pulse rounded-full bg-amber-400" />
                {it.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function SideNav({ items }: { items: NavItem[] }) {
  return <Items items={items} />;
}

export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  // lock page scroll + Escape closes while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <>
      <button onClick={() => setOpen(true)} className="grid size-9 place-items-center rounded-lg border border-line" aria-label="Open menu" aria-expanded={open}>
        <Menu className="size-4" />
      </button>
      {/* rendered on <body> (portal) so the blurred sticky header can't trap it inside its own box;
          `open` only becomes true after a tap, so this never runs during server rendering */}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[70] bg-black/60 lg:hidden" onClick={() => setOpen(false)}>
            <div role="dialog" aria-modal="true" aria-label="Menu" className="h-dvh w-72 max-w-[85vw] overflow-y-auto overscroll-contain border-r border-line bg-surface py-4" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex justify-end px-4">
                <button onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg border border-line" aria-label="Close menu"><X className="size-4" /></button>
              </div>
              <Items items={items} onClick={() => setOpen(false)} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
