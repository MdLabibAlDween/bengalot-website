import "server-only";
import { after } from "next/server";
import { all, get, run } from "./db";
import { emailTicketMessage, notifyStaff } from "./notify";

export const TICKET_CATEGORIES = [
  { id: "problem", label: "Something isn't working" },
  { id: "change", label: "Change request" },
  { id: "billing", label: "Billing & payments" },
  { id: "question", label: "Question" },
  { id: "other", label: "Other" },
] as const;
export const TICKET_PRIORITIES = ["low", "normal", "high", "urgent"] as const;
export const TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;

export const categoryLabel = (id: string) => TICKET_CATEGORIES.find((c) => c.id === id)?.label ?? id;
export const isCategory = (v: string) => TICKET_CATEGORIES.some((c) => c.id === v);

export type Ticket = {
  id: number;
  client_id: number;
  project_id: number | null;
  subject: string;
  category: string;
  priority: string;
  status: string;
  last_reply_by: "client" | "staff";
  created_at: string;
  updated_at: string | null;
  company: string;
  contact_name: string;
  project_name: string | null;
};
export type TicketMessage = { id: number; author_type: "client" | "staff"; author_name: string; body: string; created_at: string };

const BASE = `SELECT t.id, t.client_id, t.project_id, t.subject, t.category, t.priority, t.status, t.last_reply_by,
  t.created_at, COALESCE(t.updated_at, t.created_at) AS updated_at, c.company, c.contact_name, p.name AS project_name,
  (SELECT COUNT(*) FROM ticket_messages m WHERE m.ticket_id = t.id) AS message_count
  FROM tickets t JOIN clients c ON c.id = t.client_id LEFT JOIN projects p ON p.id = t.project_id`;

export function getTicket(id: number) {
  return get<Ticket & { message_count: number }>(`${BASE} WHERE t.id = ?`, id);
}

export function listTickets(opts: { clientId?: number; status?: string } = {}) {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (opts.clientId) { where.push("t.client_id = ?"); params.push(opts.clientId); }
  if (opts.status === "active") where.push("t.status IN ('open','in_progress')");
  else if (opts.status && opts.status !== "all") { where.push("t.status = ?"); params.push(opts.status); }
  return all<Ticket & { message_count: number }>(
    `${BASE} ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY CASE t.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END, COALESCE(t.updated_at, t.created_at) DESC`,
    ...params,
  );
}

export function getMessages(ticketId: number) {
  return all<TicketMessage>("SELECT id, author_type, author_name, body, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY id", ticketId);
}

/** Tickets the team still needs to answer (the client wrote last). */
export const waitingOnStaff = () =>
  get<{ n: number }>("SELECT COUNT(*) n FROM tickets WHERE status IN ('open','in_progress') AND last_reply_by = 'client'")?.n ?? 0;

/** Tickets with a team reply the client hasn't answered yet. */
export const waitingOnClient = (clientId: number) =>
  get<{ n: number }>("SELECT COUNT(*) n FROM tickets WHERE client_id = ? AND status IN ('open','in_progress') AND last_reply_by = 'staff'", clientId)?.n ?? 0;

/**
 * Add a message to a ticket and notify the other side by email
 * (team reply → client, client message → staff inbox).
 */
export async function addTicketMessage(ticketId: number, from: "client" | "staff", authorName: string, body: string) {
  run("INSERT INTO ticket_messages (ticket_id, author_type, author_name, body) VALUES (?,?,?,?)", ticketId, from, authorName, body);
  // a client writing on a resolved ticket reopens it; a team reply on a new ticket marks it in progress
  run(
    `UPDATE tickets SET updated_at = datetime('now'), last_reply_by = ?,
       status = CASE WHEN ? = 'client' AND status IN ('resolved','closed') THEN 'open'
                     WHEN ? = 'staff' AND status = 'open' THEN 'in_progress' ELSE status END
     WHERE id = ?`,
    from, from, from, ticketId,
  );
  const t = getTicket(ticketId);
  if (!t) return;
  // send the email after the response, so sending a message feels instant (SMTP can take a few seconds)
  after(async () => {
    try {
      if (from === "staff") await emailTicketMessage(ticketId, body);
      else await notifyStaff(`Ticket #${ticketId} from ${t.company}: ${t.subject}`, `${authorName} wrote:\n\n${body}`, `/admin/tickets/${ticketId}`);
    } catch (e) {
      console.error("[tickets] email failed", e);
    }
  });
}
