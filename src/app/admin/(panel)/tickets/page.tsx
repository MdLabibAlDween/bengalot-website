import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Badge, Empty, PageHeader } from "@/components/app/shell";
import { requireStaff } from "@/lib/auth";
import { cx, date } from "@/lib/format";
import { categoryLabel, listTickets } from "@/lib/tickets";

export const metadata = { title: "Support tickets" };

const FILTERS = [
  { id: "active", label: "Open" },
  { id: "resolved", label: "Resolved" },
  { id: "closed", label: "Closed" },
  { id: "all", label: "All" },
];

export default async function TicketsPage({ searchParams }: PageProps<"/admin/tickets">) {
  await requireStaff(["admin", "staff"]);
  const filter = String((await searchParams).f ?? "active");
  const tickets = listTickets({ status: FILTERS.some((x) => x.id === filter) ? filter : "active" });
  return (
    <>
      <PageHeader title="Support tickets" desc="Conversations with clients from their portal. Replies are emailed to the client; their messages are emailed to your staff inbox." />
      <div className="mb-4 flex flex-wrap gap-1.5">
        {FILTERS.map((x) => (
          <Link key={x.id} href={`/admin/tickets?f=${x.id}`} className={cx("rounded-full border px-3 py-1.5 text-sm transition", filter === x.id ? "border-ink/20 bg-ink/[0.07] text-ink" : "border-line text-muted hover:text-ink")}>
            {x.label}
          </Link>
        ))}
      </div>
      {tickets.length === 0 ? (
        <Empty>No tickets here.</Empty>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/60">
          {tickets.map((t) => {
            const waitingOnUs = t.last_reply_by === "client" && ["open", "in_progress"].includes(t.status);
            return (
              <li key={t.id}>
                <Link href={`/admin/tickets/${t.id}`} className="flex items-center gap-3 p-4 transition hover:bg-ink/[0.03] sm:p-5">
                  <span className={cx("size-2 shrink-0 rounded-full", waitingOnUs ? "bg-amber-400" : "bg-transparent")} title={waitingOnUs ? "Waiting for our reply" : undefined} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-muted">#{t.id}</span>
                      <span className="truncate font-medium">{t.subject}</span>
                      {waitingOnUs && <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-400">Needs reply</span>}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {t.company} · {categoryLabel(t.category)}{t.project_name ? ` · ${t.project_name}` : ""} · {t.message_count} message{t.message_count === 1 ? "" : "s"} · updated {date(t.updated_at ?? t.created_at)}
                    </p>
                  </div>
                  <span className="hidden gap-2 sm:flex"><Badge status={t.priority} /><Badge status={t.status} /></span>
                  <ChevronRight className="size-4 shrink-0 text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
