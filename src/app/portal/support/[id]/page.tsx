import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, RotateCcw } from "lucide-react";
import { Badge, Panel, btnSecondary } from "@/components/app/shell";
import { TicketThread } from "@/components/app/ticket-thread";
import { AutoRefresh, TicketReply } from "@/components/app/ticket-reply";
import { requireClient } from "@/lib/auth";
import { date } from "@/lib/format";
import { categoryLabel, getMessages, getTicket } from "@/lib/tickets";
import { replyToTicket, setOwnTicketStatus } from "../../actions";

export const metadata = { title: "Support conversation" };

export default async function PortalTicket({ params }: PageProps<"/portal/support/[id]">) {
  const s = await requireClient();
  const t = getTicket(Number((await params).id));
  if (!t || t.client_id !== s.clientId) notFound();
  const messages = getMessages(t.id);
  const done = t.status === "resolved" || t.status === "closed";

  return (
    <>
      <AutoRefresh />
      <Link href="/portal/support" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> All tickets
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{t.subject}</h1>
          <p className="mt-1 text-sm text-muted">
            #{t.id} · {categoryLabel(t.category)}{t.project_name ? ` · ${t.project_name}` : ""} · opened {date(t.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge status={t.priority} />
          <Badge status={t.status} />
        </div>
      </div>

      <Panel>
        <TicketThread messages={messages} viewer="client" />
        {t.status === "closed" ? (
          <TicketReply action={replyToTicket} ticketId={t.id} disabledText="This conversation is closed. Start a new ticket if you need anything else." />
        ) : (
          <TicketReply action={replyToTicket} ticketId={t.id} placeholder={done ? "Write to reopen this conversation…" : "Write a message to our team…"} />
        )}
      </Panel>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p>{t.last_reply_by === "staff" && !done ? "Our team replied — we'll also email you when there's something new." : "New replies appear here automatically and are emailed to you."}</p>
        {t.status !== "closed" && (
          <form action={setOwnTicketStatus}>
            <input type="hidden" name="ticket_id" value={t.id} />
            {done ? (
              <button name="status" value="open" className={btnSecondary}><RotateCcw className="size-4" /> Reopen</button>
            ) : (
              <button name="status" value="resolved" className={btnSecondary}><CheckCircle2 className="size-4" /> Mark as resolved</button>
            )}
          </form>
        )}
      </div>
    </>
  );
}
