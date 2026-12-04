import { Badge, Empty, PageHeader, btnSecondary } from "@/components/app/shell";
import { all } from "@/lib/db";
import { date } from "@/lib/format";
import { updateTicket } from "../actions";
import { requireStaff } from "@/lib/auth";

export default async function TicketsPage() {
  await requireStaff(["admin", "staff"]);
  const tickets = all<{ id: number; subject: string; message: string; priority: string; status: string; reply: string | null; created_at: string; company: string }>(
    `SELECT t.*, c.company FROM tickets t JOIN clients c ON c.id = t.client_id
     ORDER BY CASE t.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END, t.created_at DESC`,
  );
  return (
    <>
      <PageHeader title="Support tickets" desc="Requests raised by clients from their portal." />
      {tickets.length === 0 ? <Empty>No tickets.</Empty> : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="rounded-2xl border border-line bg-surface/60 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-muted">#{t.id}</span>
                <h2 className="font-medium">{t.subject}</h2>
                <Badge status={t.priority} />
                <span className="ml-auto text-xs text-muted">{t.company} · {date(t.created_at)}</span>
              </div>
              <p className="mt-3 text-sm text-muted">{t.message}</p>
              {t.reply && <p className="mt-3 rounded-lg border-l-2 border-brand bg-ink/[0.03] p-3 text-sm">{t.reply}</p>}
              <form action={updateTicket} className="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row">
                <input type="hidden" name="id" value={t.id} />
                <input name="reply" placeholder="Write a reply to the client…" className="input flex-1" />
                <select name="status" defaultValue={t.status} className="input sm:w-40">
                  {["open", "in_progress", "resolved", "closed"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                </select>
                <button className={btnSecondary}>Update</button>
              </form>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
