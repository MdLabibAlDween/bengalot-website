import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, PageHeader, btnPrimary } from "@/components/app/shell";
import { all } from "@/lib/db";
import { date, money } from "@/lib/format";
import { serviceName } from "@/lib/content";
import { requireStaff } from "@/lib/auth";

const cols = [
  ["planning", "Planning"],
  ["in_progress", "In progress"],
  ["review", "Review"],
  ["on_hold", "On hold"],
  ["completed", "Completed"],
] as const;

export default async function ProjectsPage() {
  const session = await requireStaff();
  const canManage = session.role === "admin" || session.role === "staff";
  const projects = all<{ id: number; name: string; company: string; service: string; status: string; progress: number; due_date: string | null; budget_cents: number; currency: string }>(
    "SELECT p.*, c.company FROM projects p JOIN clients c ON c.id = p.client_id ORDER BY p.due_date",
  );
  return (
    <>
      <PageHeader title="Projects" desc="Kanban view of every client project." actions={canManage ? <Link href="/admin/projects/new" className={btnPrimary}><Plus className="size-4" /> New project</Link> : undefined} />
      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
        <div className="grid min-w-[1100px] grid-cols-5 gap-4">
          {cols.map(([k, label]) => {
            const items = projects.filter((p) => p.status === k);
            return (
              <div key={k} className="rounded-2xl border border-line bg-ink/[0.015] p-3">
                <div className="mb-3 flex items-center justify-between px-1"><Badge status={k}>{label}</Badge><span className="text-xs text-muted">{items.length}</span></div>
                <div className="space-y-3">
                  {items.map((p) => (
                    <Link key={p.id} href={`/admin/projects/${p.id}`} className="block rounded-xl border border-line bg-surface p-4 transition hover:border-ink/20">
                      <p className="text-xs text-brand">{serviceName(p.service)}</p>
                      <p className="mt-1 font-medium leading-snug">{p.name}</p>
                      <p className="mt-0.5 text-xs text-muted">{p.company}</p>
                      <div className="mt-3 h-1.5 rounded-full bg-ink/5"><div className="h-full rounded-full bg-brand-2" style={{ width: `${p.progress}%` }} /></div>
                      <div className="mt-2 flex justify-between text-xs text-muted"><span>{p.progress}%</span><span>Due {date(p.due_date)}</span></div>
                      {p.budget_cents > 0 && <p className="mt-2 text-xs text-muted">Budget {money(p.budget_cents, p.currency)}</p>}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
