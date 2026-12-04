import type { TicketMessage } from "@/lib/tickets";
import { cx } from "@/lib/format";

const time = (iso: string) =>
  new Date(iso.replace(" ", "T") + "Z").toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });

/**
 * A support conversation as chat bubbles. "Me" (the viewer's side) sits on the right in brand colour,
 * the other side on the left.
 */
export function TicketThread({ messages, viewer }: { messages: TicketMessage[]; viewer: "client" | "staff" }) {
  if (messages.length === 0) return <p className="p-6 text-center text-sm text-muted">No messages yet.</p>;
  return (
    <ol className="space-y-4 p-4 sm:p-6">
      {messages.map((m) => {
        const mine = m.author_type === viewer;
        const team = m.author_type === "staff";
        return (
          <li key={m.id} className={cx("flex", mine ? "justify-end" : "justify-start")}>
            <div className={cx("max-w-[85%] sm:max-w-[75%]")}>
              <p className={cx("mb-1 flex items-center gap-1.5 text-xs text-muted", mine && "justify-end")}>
                <span className="font-medium text-ink/80">{team ? (viewer === "client" ? "Bengalot team" : `${m.author_name} (team)`) : m.author_name}</span>
                <span>· {time(m.created_at)}</span>
              </p>
              <div
                className={cx(
                  "whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md border border-line bg-ink/[0.04]",
                )}
              >
                {m.body}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
