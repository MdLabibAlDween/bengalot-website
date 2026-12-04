import Link from "next/link";
import { Check, ExternalLink, Server } from "lucide-react";
import { Badge, PageHeader } from "@/components/app/shell";
import { btnPrimary, btnSecondary } from "@/components/app/styles";
import { StageTracker } from "@/components/app/stage-tracker";
import { all } from "@/lib/db";
import { requireClient } from "@/lib/auth";
import { getInvoice } from "@/lib/invoices";
import { STAGE_INFO, type ProjectRow, type Subscription } from "@/lib/workflow";
import { cx, date, money } from "@/lib/format";
import { serviceName } from "@/lib/content";
import { approvePreview } from "../actions";

export default async function PortalProjects() {
  const s = await requireClient();
  const projects = all<ProjectRow & { start_date: string | null; due_date: string | null; description: string | null }>(
    "SELECT * FROM projects WHERE client_id = ? ORDER BY CASE stage WHEN 'delivered' THEN 1 ELSE 0 END, id DESC",
    s.clientId,
  );
  const ms = all<{ id: number; project_id: number; title: string; due_date: string | null; done: number }>(
    "SELECT m.* FROM milestones m JOIN projects p ON p.id = m.project_id WHERE p.client_id = ? ORDER BY m.due_date, m.id",
    s.clientId,
  );
  const subs = all<Subscription>("SELECT * FROM subscriptions WHERE client_id = ? AND status != 'cancelled'", s.clientId);

  return (
    <>
      <PageHeader title="Projects" desc="Follow each project from free designs to launch." />
      <div className="space-y-6">
        {projects.map((p) => {
          const list = ms.filter((m) => m.project_id === p.id);
          const adv = p.advance_invoice_id ? getInvoice(p.advance_invoice_id) : null;
          const fin = p.final_invoice_id ? getInvoice(p.final_invoice_id) : null;
          const sub = subs.find((x) => x.project_id === p.id);
          return (
            <section key={p.id} id={`p${p.id}`} className="rounded-2xl border border-line bg-surface/60 p-5 sm:p-6">
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-brand">{serviceName(p.service)}</p>
                  <h2 className="mt-1 text-lg font-semibold">{p.name}</h2>
                </div>
                <Badge status={p.stage === "delivered" ? "paid" : "sent"}>{STAGE_INFO[p.stage].label}</Badge>
              </div>
              <div className="mt-4"><StageTracker stage={p.stage} /></div>
              <p className="mt-4 rounded-xl bg-brand/10 px-4 py-3 text-sm">{STAGE_INFO[p.stage].client}</p>

              {/* next action for the client */}
              <div className="mt-4 flex flex-wrap gap-2">
                {p.stage === "advance" && adv && adv.balance > 0 && (
                  <Link href={`/portal/invoices/${adv.id}`} className={btnPrimary}>Pay {p.advance_percent}% advance · {money(adv.balance, adv.currency)}</Link>
                )}
                {p.preview_url && ["preview", "final", "delivered"].includes(p.stage) && (
                  <a href={p.preview_url} target="_blank" rel="noreferrer" className={btnSecondary}><ExternalLink className="size-4" /> Open live preview</a>
                )}
                {p.stage === "preview" && (
                  <form action={approvePreview}>
                    <input type="hidden" name="project_id" value={p.id} />
                    <button className={btnPrimary}><Check className="size-4" /> I&apos;m happy — approve & get final bill</button>
                  </form>
                )}
                {fin && fin.balance > 0 && (
                  <Link href={`/portal/invoices/${fin.id}`} className={btnPrimary}>Pay final bill · {money(fin.balance, fin.currency)}</Link>
                )}
                {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className={btnSecondary}><ExternalLink className="size-4" /> Visit live website</a>}
              </div>

              {p.quote_cents != null && (
                <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                  <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">Project price</dt><dd className="mt-0.5 font-semibold">{money(p.quote_cents, p.currency)}</dd></div>
                  <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">Advance ({p.advance_percent}%)</dt><dd className="mt-0.5 font-semibold">{adv ? (adv.balance > 0 ? `Due ${money(adv.balance, adv.currency)}` : "Paid ✓") : "—"}</dd></div>
                  <div className="rounded-xl border border-line p-3"><dt className="text-xs text-muted">Final bill</dt><dd className="mt-0.5 font-semibold">{fin ? (fin.balance > 0 ? `Due ${money(fin.balance, fin.currency)}` : "Paid ✓") : "After you approve"}</dd></div>
                </dl>
              )}

              {sub && (
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-line p-3 text-sm">
                  <Server className="size-4 text-brand" />
                  <span className="font-medium">{sub.name}</span>
                  <span className="text-muted">{money(sub.amount_cents, sub.currency)} / month · next bill {date(sub.next_bill_date)}</span>
                  <Badge status={sub.status === "active" ? "paid" : "on_hold"}>{sub.status}</Badge>
                </div>
              )}

              {list.length > 0 && (
                <ol className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((m, i) => (
                    <li key={m.id} className={cx("flex items-start gap-3 rounded-xl border p-3", m.done ? "border-brand-2/30 bg-brand-2/[0.05]" : "border-line")}>
                      <span className={cx("grid size-6 shrink-0 place-items-center rounded-full text-xs", m.done ? "bg-brand-2 text-bg" : "border border-line text-muted")}>{m.done ? <Check className="size-3.5" /> : i + 1}</span>
                      <div><p className="text-sm">{m.title}</p><p className="text-xs text-muted">{date(m.due_date)}</p></div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          );
        })}
        {projects.length === 0 && <p className="rounded-2xl border border-line p-10 text-center text-sm text-muted">No projects yet.</p>}
      </div>
    </>
  );
}
