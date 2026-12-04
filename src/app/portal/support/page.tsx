import { Badge, PageHeader, Panel } from "@/components/app/shell";
import { all } from "@/lib/db";
import { requireClient } from "@/lib/auth";
import { date } from "@/lib/format";
import { TicketForm } from "./ticket-form";

export default async function PortalSupport() {
  const s = await requireClient();
  const tickets = all<{ id: number; subject: string; message: string; priority: string; status: string; reply: string | null; created_at: string }>(
    "SELECT * FROM tickets WHERE client_id = ? ORDER BY created_at DESC",
    s.clientId,
  );
  return (
    <>
      <PageHeader title="Support" desc="Report an issue or request a change. We usually respond within a few hours." />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {tickets.length === 0 && <p className="rounded-2xl border border-line p-10 text-center text-sm text-muted">No tickets yet.</p>}
          {tickets.map((t) => (
            <div key={t.id} className="rounded-2xl border border-line bg-surface/60 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-muted">#{t.id}</span>
                <h2 className="font-medium">{t.subject}</h2>
                <span className="ml-auto flex gap-2"><Badge status={t.priority} /><Badge status={t.status} /></span>
              </div>
              <p className="mt-2 text-sm text-muted">{t.message}</p>
              {t.reply && <p className="mt-3 rounded-lg border-l-2 border-brand bg-ink/[0.03] p-3 text-sm"><span className="mb-1 block text-xs text-brand">Bengalot team</span>{t.reply}</p>}
              <p className="mt-3 text-xs text-muted">Opened {date(t.created_at)}</p>
            </div>
          ))}
        </div>
        <Panel title="New ticket"><TicketForm /></Panel>
      </div>
    </>
  );
}
