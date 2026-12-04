import Link from "next/link";
import { ChevronRight, MessageCircle } from "lucide-react";
import { Badge, PageHeader, Panel } from "@/components/app/shell";
import { all } from "@/lib/db";
import { requireClient } from "@/lib/auth";
import { date } from "@/lib/format";
import { categoryLabel, listTickets } from "@/lib/tickets";
import { TicketForm } from "./ticket-form";

export const metadata = { title: "Support" };

export default async function PortalSupport() {
  const s = await requireClient();
  const tickets = listTickets({ clientId: s.clientId! });
  const projects = all<{ id: number; name: string }>("SELECT id, name FROM projects WHERE client_id = ? ORDER BY id DESC", s.clientId);
  return (
    <>
      <PageHeader title="Support" desc="Report a problem, ask for a change or ask a question — and chat with our team right here. We usually reply within a few hours." />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {tickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-10 text-center">
              <MessageCircle className="mx-auto size-8 text-muted" />
              <p className="mt-3 font-medium">No conversations yet</p>
              <p className="mt-1 text-sm text-muted">Start one with the form — you&apos;ll be able to chat with our team inside the ticket.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/60">
              {tickets.map((t) => {
                const newReply = t.last_reply_by === "staff" && ["open", "in_progress"].includes(t.status);
                return (
                  <li key={t.id}>
                    <Link href={`/portal/support/${t.id}`} className="flex items-center gap-3 p-4 transition hover:bg-ink/[0.03] sm:p-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-muted">#{t.id}</span>
                          <span className="truncate font-medium">{t.subject}</span>
                          {newReply && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">New reply</span>}
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {categoryLabel(t.category)}{t.project_name ? ` · ${t.project_name}` : ""} · {t.message_count} message{t.message_count === 1 ? "" : "s"} · updated {date(t.updated_at ?? t.created_at)}
                        </p>
                      </div>
                      <Badge status={t.status} />
                      <ChevronRight className="size-4 shrink-0 text-muted" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <Panel title="New ticket"><TicketForm projects={projects} /></Panel>
      </div>
    </>
  );
}
