import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { Badge, PageHeader, Panel, Stat, btnPrimary } from "@/components/app/shell";
import { all, get } from "@/lib/db";
import { requireClient } from "@/lib/auth";
import { listInvoices } from "@/lib/invoices";
import { date, money } from "@/lib/format";
import { serviceName } from "@/lib/content";

export default async function PortalHome() {
  const s = await requireClient();
  const client = get<{ company: string }>("SELECT company FROM clients WHERE id = ?", s.clientId)!;
  const projects = all<{ id: number; name: string; service: string; status: string; progress: number; due_date: string | null }>(
    "SELECT * FROM projects WHERE client_id = ? ORDER BY CASE status WHEN 'completed' THEN 1 ELSE 0 END, due_date",
    s.clientId,
  );
  const invoices = listInvoices(s.clientId).filter((i) => i.status !== "draft");
  const unpaid = invoices.filter((i) => ["sent", "partial", "overdue"].includes(i.displayStatus));
  const due = unpaid.reduce((sum, i) => sum + i.balance, 0);
  const next = all<{ title: string; due_date: string | null; project: string }>(
    "SELECT m.title, m.due_date, p.name project FROM milestones m JOIN projects p ON p.id = m.project_id WHERE p.client_id = ? AND m.done = 0 ORDER BY m.due_date LIMIT 4",
    s.clientId,
  );

  return (
    <>
      <PageHeader title={`Welcome back, ${s.name.split(" ")[0]}`} desc={`${client.company} · everything about your projects in one place.`} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Active projects" value={String(projects.filter((p) => p.status !== "completed").length)} />
        <Stat label="Balance due" value={money(due)} hint={`${unpaid.length} unpaid invoice${unpaid.length === 1 ? "" : "s"}`} />
        <Stat label="Next milestone" value={next[0] ? date(next[0].due_date) : "—"} hint={next[0]?.title} />
      </div>

      {unpaid.length > 0 && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand/30 bg-brand/[0.07] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium">You have {unpaid.length} invoice{unpaid.length > 1 ? "s" : ""} waiting · {money(due)}</p>
            <p className="text-sm text-muted">Pay securely online with ZiniPay — bKash, Nagad, Rocket or card.</p>
          </div>
          <Link href="/portal/invoices" className={btnPrimary}>View & pay <ArrowRight className="size-4" /></Link>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Your projects" className="xl:col-span-2">
          <ul className="divide-y divide-line">
            {projects.map((p) => (
              <li key={p.id}>
                <Link href={`/portal/projects#p${p.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-ink/[0.02]">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted">{serviceName(p.service)} · due {date(p.due_date)}</p>
                    <div className="mt-2 h-1.5 max-w-sm rounded-full bg-ink/5"><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-2" style={{ width: `${p.progress}%` }} /></div>
                  </div>
                  <span className="text-sm tabular-nums text-muted">{p.progress}%</span>
                  <Badge status={p.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Upcoming milestones">
          {next.length === 0 ? <p className="p-5 text-sm text-muted">All caught up.</p> : (
            <ul className="divide-y divide-line">
              {next.map((m) => (
                <li key={m.title + m.project} className="flex items-start gap-3 px-5 py-3.5">
                  <CircleCheck className="mt-0.5 size-4 text-muted" />
                  <div><p className="text-sm">{m.title}</p><p className="text-xs text-muted">{m.project} · {date(m.due_date)}</p></div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
