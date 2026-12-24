import type { Metadata } from "next";
import { maybeRunJobs } from "@/lib/jobs";
import { AppShell } from "@/components/app/shell";
import type { NavItem } from "@/components/app/side-nav";
import { requireClient } from "@/lib/auth";
import { listInvoices } from "@/lib/invoices";
import { waitingOnClient } from "@/lib/tickets";
import { isHiddenPath } from "@/lib/admin-sections";

export const metadata: Metadata = { title: "Client Portal", robots: { index: false } };

export default async function PortalLayout({ children }: LayoutProps<"/portal">) {
  const s = await requireClient();
  maybeRunJobs();
  const unpaid = listInvoices(s.clientId).filter((i) => ["sent", "partial", "overdue"].includes(i.displayStatus)).length;
  const nav: NavItem[] = [
    { href: "/portal", label: "Overview", icon: "LayoutDashboard", exact: true },
    { href: "/portal/support", label: "Support", icon: "LifeBuoy", badge: waitingOnClient(s.clientId!) },
    { href: "/portal/projects", label: "Projects", icon: "FolderKanban" },
    { href: "/portal/invoices", label: "Invoices", icon: "FileText", badge: unpaid },
    { href: "/portal/profile", label: "Profile", icon: "UserRound" },
  ];
  return (
    <AppShell session={s} nav={nav.filter((i) => !isHiddenPath(i.href))} area="Client portal">
      {children}
    </AppShell>
  );
}
