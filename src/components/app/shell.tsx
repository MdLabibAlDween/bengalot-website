import Link from "next/link";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { logout } from "@/app/login/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { SideNav, MobileNav, type NavItem } from "./side-nav";
import type { Session } from "@/lib/auth";

export function AppShell({ session, nav, area, children }: { session: Session; nav: NavItem[]; area: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Link href="/"><Logo className="h-8" /></Link>
          <ThemeToggle className="size-8" />
        </div>
        {/* only the menu list scrolls; logo stays on top, account row stays at the bottom */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3 [scrollbar-width:thin]">
          <p className="px-5 pb-2 pt-3 text-[11px] font-medium uppercase tracking-wider text-muted">{area}</p>
          <SideNav items={nav} />
        </div>
        <div className="shrink-0 border-t border-line p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-2 text-xs font-semibold">
              {session.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{session.name}</p>
              <p className="truncate text-xs capitalize text-muted">{session.role}</p>
            </div>
            <form action={logout}>
              <button className="grid size-8 place-items-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink" aria-label="Sign out" title="Sign out">
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur lg:hidden">
          <MobileNav items={nav} />
          <Link href="/"><Logo /></Link>
          <ThemeToggle className="ml-auto size-9" />
          <form action={logout}>
            <button className="grid size-9 place-items-center rounded-lg border border-line text-muted" aria-label="Sign out"><LogOut className="size-4" /></button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, desc, actions }: { title: string; desc?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {desc && <p className="mt-1 text-sm text-muted">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const tones: Record<string, string> = {
  green: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  blue: "bg-sky-500/10 text-sky-400 ring-sky-500/20",
  violet: "bg-violet-500/10 text-violet-300 ring-violet-500/20",
  amber: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  red: "bg-red-500/10 text-red-400 ring-red-500/20",
  gray: "bg-ink/5 text-muted ring-white/10",
};

const statusTone: Record<string, keyof typeof tones> = {
  paid: "green", completed: "green", won: "green", resolved: "green", closed: "gray",
  sent: "blue", in_progress: "blue", contacted: "blue",
  partial: "violet", review: "violet", proposal: "violet", negotiation: "violet",
  draft: "gray", planning: "gray", new: "amber", open: "amber", normal: "gray", low: "gray",
  overdue: "red", void: "gray", lost: "red", high: "red", urgent: "red", on_hold: "amber",
};

export function Badge({ status, children }: { status: string; children?: React.ReactNode }) {
  const tone = tones[statusTone[status] ?? "gray"];
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${tone}`}>
      {children ?? status.replace(/_/g, " ")}
    </span>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-line bg-surface/60 ${className ?? ""}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-sm font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, icon }: { label: string; value: React.ReactNode; hint?: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface/60 p-5">
      <div className="flex items-center justify-between text-muted">
        <p className="text-sm">{label}</p>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-muted">{children}</p>;
}

export { th, td, btn, btnPrimary, btnSecondary, btnDanger } from "./styles";
