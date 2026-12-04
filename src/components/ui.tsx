import Link from "next/link";
import * as Icons from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/format";

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const C = (Icons as unknown as Record<string, React.ComponentType<LucideProps>>)[name] ?? Icons.Circle;
  return <C {...props} />;
}

export { Logo } from "./logo";

type BtnProps = { variant?: "primary" | "secondary" | "ghost"; size?: "sm" | "md" | "lg"; className?: string; children: ReactNode };
const btnBase =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:opacity-50 disabled:pointer-events-none";
const btnVariants = {
  primary:
    "bg-ink text-bg hover:bg-ink/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_1px_2px_rgba(0,0,0,0.4),0_10px_24px_-12px_rgba(0,0,0,0.7)]",
  secondary: "border border-line bg-transparent text-ink hover:bg-ink/[0.04] hover:border-ink/25",
  ghost: "text-muted hover:text-ink hover:bg-ink/5",
};
const btnSizes = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-sm", lg: "h-12 px-7 text-[0.95rem]" };

export function ButtonLink({ href, variant = "primary", size = "md", className, children }: BtnProps & { href: string }) {
  return (
    <Link href={href} className={cx(btnBase, btnVariants[variant], btnSizes[size], className)}>
      {children}
    </Link>
  );
}

export function Button({ variant = "primary", size = "md", className, children, ...rest }: BtnProps & ComponentProps<"button">) {
  return (
    <button className={cx(btnBase, btnVariants[variant], btnSizes[size], className)} {...rest}>
      {children}
    </button>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
      <span className="h-px w-6 bg-brand/60" aria-hidden />
      {children}
    </span>
  );
}

export function SectionHeading({ title, desc, center = true }: { eyebrow?: string; title: ReactNode; desc?: string; center?: boolean }) {
  return (
    <div className={cx("max-w-2xl", center && "mx-auto text-center")}>
      {/* small section labels ("eyebrow") were removed from the design; the prop is kept so call sites don't need changing */}
      <h2 className="text-[1.9rem] font-semibold leading-[1.1] sm:text-5xl text-balance">{title}</h2>
      {desc && <p className="mt-4 text-base leading-relaxed text-muted text-pretty sm:text-lg">{desc}</p>}
    </div>
  );
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}
