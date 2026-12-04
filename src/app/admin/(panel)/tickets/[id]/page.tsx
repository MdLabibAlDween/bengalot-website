import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge, Panel, btnSecondary } from "@/components/app/shell";
import { TicketThread } from "@/components/app/ticket-thread";
import { AutoRefresh, TicketReply } from "@/components/app/ticket-reply";
import { requireStaff } from "@/lib/auth";
import { date } from "@/lib/format";
import { categoryLabel, getMessages, getTicket, TICKET_PRIORITIES, TICKET_STATUSES } from "@/lib/tickets";
import { replyAsTeam, updateTicket } from "../../actions";

export const metadata = { title: "Ticket" };

export default async function AdminTicket({ params }: PageProps<"/admin/tickets/[id]">) {
  await requireStaff(["admin", "staff"]);
  const t = getTicket(Number((await params).id));
  if (!t) notFound();
  const messages = getMessages(t.id);

  return (
    <>
      <AutoRefresh />
      <Link href="/admin/tickets" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> All tickets
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{t.subject}</h1>
          <p className="mt-1 text-sm text-muted">#{t.id} · {categoryLabel(t.category)} · opened {date(t.created_at)}</p>
        </div>
        <div className="flex items-center gap-2"><Badge status={t.priority} /><Badge status={t.status} /></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Panel>
            <TicketThread messages={messages} viewer="staff" />
            <TicketReply action={replyAsTeam} ticketId={t.id} placeholder={`Reply to ${t.contact_name}… (they get it by email too)`} />
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Details">
            <dl className="space-y-2.5 p-5 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted">Client</dt><dd><Link href={`/admin/clients/${t.client_id}`} className="text-brand hover:underline">{t.company}</Link></dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Contact</dt><dd>{t.contact_name}</dd></div>
              {t.project_name && <div className="flex justify-between gap-3"><dt className="text-muted">Project</dt><dd><Link href={`/admin/projects/${t.project_id}`} className="text-brand hover:underline">{t.project_name}</Link></dd></div>}
              <div className="flex justify-between gap-3"><dt className="text-muted">Waiting on</dt><dd>{["resolved", "closed"].includes(t.status) ? "—" : t.last_reply_by === "client" ? <span className="text-amber-400">our reply</span> : "the client"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Last update</dt><dd>{date(t.updated_at ?? t.created_at)}</dd></div>
            </dl>
          </Panel>
          <Panel title="Status & priority">
            {/* key: re-mount when status/priority change (e.g. a reply moves it to "in progress"),
                otherwise the dropdowns keep showing — and would re-save — the old values */}
            <form key={`${t.status}-${t.priority}`} action={updateTicket} className="space-y-3 p-5">
              <input type="hidden" name="ticket_id" value={t.id} />
              <div>
                <label className="label" htmlFor="tk-status">Status</label>
                <select id="tk-status" name="status" defaultValue={t.status} className="input">
                  {TICKET_STATUSES.map((x) => <option key={x} value={x}>{x.replace("_", " ")}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="tk-priority">Priority</label>
                <select id="tk-priority" name="priority" defaultValue={t.priority} className="input">
                  {TICKET_PRIORITIES.map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>
              <button className={`${btnSecondary} w-full justify-center`}>Save</button>
              <p className="text-xs text-muted">Replying moves a new ticket to &ldquo;in progress&rdquo;. If the client writes on a resolved ticket it reopens automatically.</p>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}
