import type { Metadata } from "next";
import { maybeRunJobs } from "@/lib/jobs";
import { AppShell } from "@/components/app/shell";
import type { NavItem } from "@/components/app/side-nav";
import { requireStaff } from "@/lib/auth";
import { get } from "@/lib/db";
import { waitingOnStaff } from "@/lib/tickets";
import { isHiddenPath } from "@/lib/admin-sections";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireStaff();
  maybeRunJobs();
  const newLeads = get<{ n: number }>("SELECT COUNT(*) n FROM leads WHERE status = 'new'")?.n ?? 0;
  // badge = tickets waiting for the team's reply (the client wrote last)
  const openTickets = waitingOnStaff();
  const role = session.role;
  const nav: NavItem[] = [
    { href: "/admin", label: "Dashboard", icon: "LayoutDashboard", exact: true },
    { href: "/admin/clients", label: "Clients", icon: "Building2" },
    { href: "/admin/leads", label: "Leads", icon: "Inbox", badge: newLeads },
    { href: "/admin/projects", label: "Projects", icon: "FolderKanban" },
  ];
  if (role === "admin" || role === "staff") {
    const answers = get<{ n: number }>("SELECT COUNT(*) n FROM sample_links WHERE seen = 0")?.n ?? 0;
    nav.splice(1, 0,
      { href: "/admin/tickets", label: "Support", icon: "LifeBuoy", badge: openTickets },
      { href: "/admin/samples", label: "Send samples", icon: "Images", badge: answers },
    );
  }
  // Role matrix (docs/GUIDE.md): finance → money pages, staff → support/content, admin → everything.
  if (role === "admin" || role === "finance") {
    nav.push(
      { href: "/admin/subscriptions", label: "Monthly plans", icon: "CreditCard" },
      { href: "/admin/invoices", label: "Invoices", icon: "FileText" },
      { href: "/admin/payments", label: "Payments", icon: "Wallet" },
    );
  }
  if (role === "admin" || role === "staff") {
    nav.push(
      { href: "/admin/subscribers", label: "Subscribers", icon: "Mail" },
      { href: "/admin/content", label: "Site content", icon: "PenLine" },
    );
  }
  if (role === "admin") {
    nav.push(
      { href: "/admin/integrations", label: "Integrations", icon: "Settings" },
      { href: "/admin/team", label: "Team & Access", icon: "Users" },
    );
  }
  return (
    <AppShell session={session} nav={nav.filter((i) => !isHiddenPath(i.href))} area="Admin panel">
      {children}
    </AppShell>
  );
}
