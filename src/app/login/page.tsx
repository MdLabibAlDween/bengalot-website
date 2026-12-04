import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FolderKanban, LifeBuoy, Receipt } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getSession } from "@/lib/auth";
import { agencySettings } from "@/lib/i18n-server";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Client portal sign in", robots: { index: false, follow: false } };

export default async function ClientLoginPage() {
  const s = await getSession();
  if (s) redirect(s.role === "client" ? "/portal" : "/admin");
  const { wa } = agencySettings();
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <div className="glow pointer-events-none absolute inset-0" />
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <ThemeToggle className="absolute right-4 top-4" />
      <div className="fade-up relative w-full max-w-sm">
        <Link href="/" className="flex justify-center"><Logo /></Link>
        <div className="card mt-8 p-7">
          <h1 className="text-xl font-semibold">Client portal</h1>
          <p className="mt-1 text-sm text-muted">Sign in with the login we sent you on WhatsApp.</p>
          <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] text-muted">
            {[[FolderKanban, "Project progress"], [Receipt, "Invoices & payments"], [LifeBuoy, "Support"]].map(([I, l]) => {
              const Ico = I as typeof FolderKanban;
              return <li key={l as string} className="rounded-xl border border-line bg-ink/[0.02] px-1 py-2.5"><Ico className="mx-auto mb-1 size-4 text-brand" />{l as string}</li>;
            })}
          </ul>
          <div className="mt-6"><LoginForm area="client" /></div>
        </div>
        <div className="mt-5 rounded-2xl border border-line bg-surface/70 p-4 text-center text-sm">
          <p className="text-muted">No account yet? Portal accounts are created by our team once we&apos;ve agreed your project on WhatsApp.</p>
          <a href={wa("Hi Bengalot! I'd like to discuss a project.")} target="_blank" rel="noreferrer" className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-[#25D366] px-5 font-medium text-[#04210f]">
            Chat with us on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
