import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/app/login/login-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const s = await getSession();
  if (s) redirect(s.role === "client" ? "/portal" : "/admin");
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_circle_at_50%_0%,color-mix(in_oklab,var(--brand)_18%,transparent),transparent_70%)]" />
      <ThemeToggle className="absolute right-4 top-4" />
      <div className="fade-up relative w-full max-w-sm">
        <div className="flex flex-col items-center gap-3">
          <Logo />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ink/[0.03] px-3 py-1 text-xs font-medium text-muted">
            <ShieldCheck className="size-3.5 text-brand" /> Admin panel · staff only
          </span>
        </div>
        <div className="card mt-8 p-7">
          <h1 className="text-xl font-semibold">Staff sign in</h1>
          <p className="mt-1 text-sm text-muted">Leads, clients, projects, invoices and website content.</p>
          <div className="mt-6"><LoginForm area="staff" /></div>
        </div>
        <p className="mt-6 text-center text-xs text-muted">Staff accounts are added by an admin in Team &amp; Access.</p>
      </div>
    </div>
  );
}
