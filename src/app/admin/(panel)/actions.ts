"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { get, run, tx } from "@/lib/db";
import { requireStaff, type Role } from "@/lib/auth";
import { getInvoice, nextInvoiceNumber } from "@/lib/invoices";
import { onInvoicePaid } from "@/lib/workflow";
import { emailInvoice, emailPortalReady } from "@/lib/notify";
import { addTicketMessage, getTicket, TICKET_PRIORITIES, TICKET_STATUSES } from "@/lib/tickets";
import { afterPayment } from "@/lib/jobs";
import { addDays, clientCode, today } from "@/lib/format";
import { hasPaidPlan } from "@/lib/plans";

const s = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const n = (fd: FormData, k: string) => Number(fd.get(k) ?? 0) || 0;
const cents = (v: string | number) => Math.round(Number(String(v).replace(/[^0-9.-]/g, "")) * 100) || 0;

async function audit(action: string) {
  const me = await requireStaff();
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", me.email, action);
  return me;
}

/* ---------- Leads ---------- */
const LEAD_STATUSES = ["new", "contacted", "proposal", "negotiation", "won", "lost"];

export async function setLeadStatus(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = n(fd, "id");
  const status = s(fd, "status");
  if (!LEAD_STATUSES.includes(status)) return;
  run("UPDATE leads SET status = ? WHERE id = ?", status, id);
  await audit(`Lead #${id} → ${status}`);
  revalidatePath("/admin", "layout");
}

export async function saveQuote(fd: FormData) {
  await requireStaff(["admin", "staff", "finance"]);
  const id = n(fd, "id");
  const amount = cents(s(fd, "amount"));
  const currency = ["USD", "BDT", "EUR", "GBP"].includes(s(fd, "currency")) ? s(fd, "currency") : "BDT";
  if (amount <= 0) return;
  run(
    `UPDATE leads SET quote_cents = ?, quote_currency = ?, quote_note = ?, quoted_at = datetime('now'),
       status = CASE WHEN status IN ('new','contacted') THEN 'proposal' ELSE status END WHERE id = ?`,
    amount, currency, s(fd, "note", 2000) || null, id,
  );
  await audit(`Quoted lead #${id}: ${currency} ${(amount / 100).toFixed(2)}`);
  revalidatePath("/admin", "layout");
}

export async function deleteLead(fd: FormData) {
  await requireStaff(["admin"]);
  const id = n(fd, "id");
  run("DELETE FROM leads WHERE id = ?", id);
  await audit(`Deleted lead #${id}`);
  revalidatePath("/admin", "layout");
}

export async function convertLead(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = n(fd, "id");
  const lead = get<{ name: string; email: string; company: string | null; phone: string | null; service: string | null; message: string | null; client_id: number | null; source: string }>(
    "SELECT * FROM leads WHERE id = ?",
    id,
  );
  // Newsletter sign-ups are subscribers, not sales leads — they can never become clients.
  if (!lead || lead.client_id || lead.source === "newsletter") return;
  const { c: clientId, pid } = tx(() => {
    const c = Number(
      run("INSERT INTO clients (company, contact_name, email, phone) VALUES (?,?,?,?)", lead.company || lead.name, lead.name, lead.email, lead.phone)
        .lastInsertRowid,
    );
    const pid = Number(run(
      "INSERT INTO projects (client_id, name, service, status, description, start_date, stage, currency) VALUES (?,?,?,?,?,?,'design','BDT')",
      c,
      `${lead.company || lead.name} — ${lead.service ?? "Project"}`,
      lead.service ?? "websites",
      "planning",
      lead.message,
      today(),
    ).lastInsertRowid);
    run("UPDATE leads SET status = 'won', client_id = ? WHERE id = ?", c, id);
    return { c, pid };
  });
  await audit(`Converted lead #${id} to client #${clientId}`);
  revalidatePath("/admin", "layout");
  redirect(`/admin/projects/${pid}`); // next step: upload free designs
}

/* ---------- Clients ---------- */
export async function createClient(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const company = s(fd, "company", 160);
  const contact = s(fd, "contact_name", 120);
  const email = s(fd, "email", 160);
  if (!company || !contact || !email) return;
  const id = Number(
    run(
      "INSERT INTO clients (company, contact_name, email, phone, country, address) VALUES (?,?,?,?,?,?)",
      company, contact, email, s(fd, "phone", 60) || null, s(fd, "country", 80) || null, s(fd, "address", 300) || null,
    ).lastInsertRowid,
  );
  await audit(`Created client #${id} ${company}`);
  revalidatePath("/admin/clients");
  redirect(`/admin/clients/${id}`);
}

export async function updateClient(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = n(fd, "id");
  run(
    "UPDATE clients SET company=?, contact_name=?, email=?, phone=?, country=?, address=? WHERE id=?",
    s(fd, "company", 160), s(fd, "contact_name", 120), s(fd, "email", 160), s(fd, "phone", 60) || null, s(fd, "country", 80) || null, s(fd, "address", 300) || null, id,
  );
  await audit(`Updated client #${id}`);
  revalidatePath(`/admin/clients/${id}`);
}

export type PortalAccessState = { ok?: boolean; msg?: string; email?: string; clientId?: string; password?: string; name?: string; phone?: string | null } | null;

/** Only admins can create client logins, and only once the client's maintenance + hosting plan is paid. */
export async function grantPortalAccess(_: PortalAccessState, fd: FormData): Promise<PortalAccessState> {
  await requireStaff(["admin"]);
  const clientId = n(fd, "client_id");
  const email = s(fd, "email", 160).toLowerCase();
  const password = s(fd, "password", 200);
  const c = get<{ contact_name: string; phone: string | null }>("SELECT contact_name, phone FROM clients WHERE id = ?", clientId);
  if (!c) return { msg: "Client not found." };
  if (!hasPaidPlan(clientId)) return { msg: "Start this client's plan and record the first payment before creating a login." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { msg: "Enter a valid email." };
  if (password.length < 8) return { msg: "Password must be at least 8 characters." };
  if (get("SELECT id FROM users WHERE lower(email) = ?", email)) return { msg: "A user with that email already exists." };
  run("INSERT INTO users (name, email, password_hash, role, client_id) VALUES (?,?,?,?,?)", c.contact_name, email, bcrypt.hashSync(password, 10), "client", clientId);
  await audit(`Created client portal login ${email}`);
  await emailPortalReady(clientId, email);
  // no revalidatePath here: refreshing would replace the one-time hand-off panel (password + WhatsApp button).
  // The page shows the new login on the next visit / "Done".
  return { ok: true, msg: `Login created for ${email}.`, clientId: clientCode(clientId), email, password, name: c.contact_name, phone: c.phone };
}

/** Admin sets a new password for an existing client login. */
export async function resetClientPassword(_: PortalAccessState, fd: FormData): Promise<PortalAccessState> {
  await requireStaff(["admin"]);
  const userId = n(fd, "user_id");
  const password = s(fd, "password", 200);
  const u = get<{ email: string; client_id: number | null; name: string; phone: string | null }>(
    "SELECT u.email, u.client_id, u.name, c.phone FROM users u LEFT JOIN clients c ON c.id = u.client_id WHERE u.id = ? AND u.role = 'client'",
    userId,
  );
  if (!u) return { msg: "Client login not found." };
  if (password.length < 8) return { msg: "Password must be at least 8 characters." };
  run("UPDATE users SET password_hash = ? WHERE id = ?", bcrypt.hashSync(password, 10), userId);
  await audit(`Reset portal password for ${u.email}`);
  return { ok: true, msg: `New password set for ${u.email}.`, clientId: clientCode(u.client_id ?? 0), email: u.email, password, name: u.name, phone: u.phone };
}

export async function removeClientLogin(fd: FormData) {
  await requireStaff(["admin"]);
  const userId = n(fd, "user_id");
  const u = get<{ email: string; client_id: number }>("SELECT email, client_id FROM users WHERE id = ? AND role = 'client'", userId);
  if (!u) return;
  run("DELETE FROM users WHERE id = ?", userId);
  await audit(`Removed portal login ${u.email}`);
  revalidatePath(`/admin/clients/${u.client_id}`);
}

/* ---------- Projects ---------- */
const PROJECT_STATUSES = ["planning", "in_progress", "review", "on_hold", "completed"];

export async function createProject(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = Number(
    run(
      "INSERT INTO projects (client_id, name, service, status, budget_cents, start_date, due_date, description) VALUES (?,?,?,?,?,?,?,?)",
      n(fd, "client_id"), s(fd, "name", 160), s(fd, "service", 60), "planning", cents(s(fd, "budget")), s(fd, "start_date") || today(), s(fd, "due_date") || null, s(fd, "description", 3000) || null,
    ).lastInsertRowid,
  );
  await audit(`Created project #${id}`);
  revalidatePath("/admin/projects");
  redirect(`/admin/projects/${id}`);
}

export async function updateProject(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = n(fd, "id");
  const status = s(fd, "status");
  const progress = Math.max(0, Math.min(100, n(fd, "progress")));
  if (!PROJECT_STATUSES.includes(status)) return;
  run("UPDATE projects SET status = ?, progress = ?, due_date = ? WHERE id = ?", status, status === "completed" ? 100 : progress, s(fd, "due_date") || null, id);
  await audit(`Updated project #${id}`);
  revalidatePath(`/admin/projects/${id}`);
}

export async function addMilestone(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const pid = n(fd, "project_id");
  const title = s(fd, "title", 200);
  if (!title) return;
  run("INSERT INTO milestones (project_id, title, due_date) VALUES (?,?,?)", pid, title, s(fd, "due_date") || null);
  revalidatePath(`/admin/projects/${pid}`);
}

export async function toggleMilestone(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = n(fd, "id");
  const pid = n(fd, "project_id");
  run("UPDATE milestones SET done = 1 - done WHERE id = ?", id);
  revalidatePath(`/admin/projects/${pid}`);
}

/* ---------- Invoices ---------- */
type ItemIn = { description: string; quantity: number; unit: number };

export async function saveInvoice(_: { error?: string } | null, fd: FormData) {
  await requireStaff(["admin", "finance"]);
  const id = n(fd, "id");
  const clientId = n(fd, "client_id");
  let items: ItemIn[] = [];
  try {
    items = (JSON.parse(s(fd, "items", 50000)) as ItemIn[]).filter((i) => i.description.trim());
  } catch {
    return { error: "Invalid line items." };
  }
  if (!clientId) return { error: "Choose a client." };
  if (!items.length) return { error: "Add at least one line item." };
  const issue = s(fd, "issue_date") || today();
  const due = s(fd, "due_date") || addDays(issue, 14);
  const projectId = n(fd, "project_id") || null;
  const tax = Math.max(0, Math.min(100, Number(fd.get("tax_rate")) || 0));
  const discount = cents(s(fd, "discount"));
  const currency = ["USD", "BDT", "EUR", "GBP"].includes(s(fd, "currency")) ? s(fd, "currency") : "USD";
  const notes = s(fd, "notes", 2000) || null;

  const invoiceId = tx(() => {
    let iid = id;
    if (iid) {
      const ex = get<{ status: string }>("SELECT status FROM invoices WHERE id = ?", iid);
      if (!ex || ex.status !== "draft") throw new Error("Only draft invoices can be edited.");
      run(
        "UPDATE invoices SET client_id=?, project_id=?, issue_date=?, due_date=?, currency=?, tax_rate=?, discount_cents=?, notes=? WHERE id=?",
        clientId, projectId, issue, due, currency, tax, discount, notes, iid,
      );
      run("DELETE FROM invoice_items WHERE invoice_id = ?", iid);
    } else {
      iid = Number(
        run(
          "INSERT INTO invoices (number, client_id, project_id, issue_date, due_date, status, currency, tax_rate, discount_cents, notes) VALUES (?,?,?,?,?,?,?,?,?,?)",
          nextInvoiceNumber(), clientId, projectId, issue, due, "draft", currency, tax, discount, notes,
        ).lastInsertRowid,
      );
    }
    for (const it of items) {
      run("INSERT INTO invoice_items (invoice_id, description, quantity, unit_cents) VALUES (?,?,?,?)", iid, it.description.slice(0, 500), Math.max(0, Number(it.quantity) || 0), Math.round((Number(it.unit) || 0) * 100));
    }
    return iid;
  });
  await audit(`${id ? "Updated" : "Created"} invoice #${invoiceId}`);
  revalidatePath("/admin/invoices");
  redirect(`/admin/invoices/${invoiceId}`);
}

export async function setInvoiceStatus(fd: FormData) {
  await requireStaff(["admin", "finance"]);
  const id = n(fd, "id");
  const to = s(fd, "status");
  if (!["sent", "void", "draft"].includes(to)) return;
  const inv = getInvoice(id);
  if (!inv) return;
  let changed = false;
  if (to === "sent" && inv.status === "draft") {
    run("UPDATE invoices SET status = 'sent' WHERE id = ?", id);
    await emailInvoice(id);
    changed = true;
  }
  if (to === "void" && inv.status !== "paid" && inv.payments.length === 0) {
    run("UPDATE invoices SET status = 'void' WHERE id = ?", id);
    // Detach the pipeline reference so a replacement invoice can be created.
    if (inv.project_id) {
      if (inv.kind === "advance") run("UPDATE projects SET advance_invoice_id = NULL WHERE id = ? AND advance_invoice_id = ?", inv.project_id, id);
      if (inv.kind === "final") run("UPDATE projects SET final_invoice_id = NULL WHERE id = ? AND final_invoice_id = ?", inv.project_id, id);
    }
    changed = true;
  }
  if (to === "draft" && inv.status === "void") {
    run("UPDATE invoices SET status = 'draft' WHERE id = ?", id);
    // Relink only when the project has no replacement invoice.
    if (inv.project_id) {
      const p = get<{ advance_invoice_id: number | null; final_invoice_id: number | null }>(
        "SELECT advance_invoice_id, final_invoice_id FROM projects WHERE id = ?",
        inv.project_id,
      );
      if (p) {
        if (inv.kind === "advance" && p.advance_invoice_id === null) run("UPDATE projects SET advance_invoice_id = ? WHERE id = ?", id, inv.project_id);
        if (inv.kind === "final" && p.final_invoice_id === null) run("UPDATE projects SET final_invoice_id = ? WHERE id = ?", id, inv.project_id);
      }
    }
    changed = true;
  }
  if (!changed) return;
  await audit(`Invoice ${inv.number} → ${to}`);
  revalidatePath(`/admin/invoices/${id}`);
  revalidatePath("/admin/invoices");
}

export async function deleteInvoice(fd: FormData) {
  await requireStaff(["admin", "finance"]);
  const id = n(fd, "id");
  const inv = getInvoice(id);
  if (!inv || inv.status !== "draft") return;
  run("DELETE FROM invoices WHERE id = ?", id);
  await audit(`Deleted draft invoice ${inv.number}`);
  revalidatePath("/admin/invoices");
  redirect("/admin/invoices");
}

export async function recordPayment(_: { error?: string; ok?: boolean } | null, fd: FormData) {
  await requireStaff(["admin", "finance"]);
  const id = n(fd, "invoice_id");
  const inv = getInvoice(id);
  if (!inv) return { error: "Invoice not found." };
  if (inv.status === "void" || inv.status === "draft") return { error: "Send the invoice before recording payments." };
  const amount = cents(s(fd, "amount"));
  if (amount <= 0) return { error: "Enter an amount greater than zero." };
  if (amount > inv.balance) return { error: "Amount is more than the balance due." };
  run("INSERT INTO payments (invoice_id, amount_cents, method, reference, paid_at) VALUES (?,?,?,?,?)", id, amount, s(fd, "method", 40) || "Bank transfer", s(fd, "reference", 120) || null, s(fd, "paid_at") || today());
  const after = inv.balance - amount;
  run("UPDATE invoices SET status = ? WHERE id = ?", after <= 0 ? "paid" : "partial", id);
  if (after <= 0) onInvoicePaid(id);
  await afterPayment(id, amount);
  await audit(`Recorded payment on ${inv.number}`);
  revalidatePath(`/admin/invoices/${id}`);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/* ---------- Tickets ---------- */
/** Team reply on a ticket → added to the conversation and emailed to the client. */
export async function replyAsTeam(_: { ok?: boolean; error?: string } | null, fd: FormData): Promise<{ ok?: boolean; error?: string }> {
  const me = await requireStaff(["admin", "staff"]);
  const id = n(fd, "ticket_id");
  const body = s(fd, "body", 4000);
  if (!body) return { error: "Write a message first." };
  if (!getTicket(id)) return { error: "Ticket not found." };
  await addTicketMessage(id, "staff", me.name, body);
  await audit(`Replied to ticket #${id}`);
  revalidatePath(`/admin/tickets/${id}`);
  revalidatePath("/admin/tickets");
  return { ok: true };
}

/** Change a ticket's status and/or priority. */
export async function updateTicket(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  const id = n(fd, "ticket_id");
  const status = s(fd, "status");
  const priority = s(fd, "priority");
  const t = getTicket(id);
  if (!t) return;
  const nextStatus = (TICKET_STATUSES as readonly string[]).includes(status) ? status : t.status;
  const nextPriority = (TICKET_PRIORITIES as readonly string[]).includes(priority) ? priority : t.priority;
  if (nextStatus === t.status && nextPriority === t.priority) return;
  run("UPDATE tickets SET status = ?, priority = ?, updated_at = datetime('now') WHERE id = ?", nextStatus, nextPriority, id);
  await audit(`Ticket #${id} → ${nextStatus} / ${nextPriority}`);
  revalidatePath(`/admin/tickets/${id}`);
  revalidatePath("/admin/tickets");
}

/* ---------- Team ---------- */
export async function createStaff(_: { msg?: string; ok?: boolean } | null, fd: FormData) {
  await requireStaff(["admin"]);
  const email = s(fd, "email", 160).toLowerCase();
  const role = s(fd, "role") as Role;
  const password = s(fd, "password", 200);
  if (!["admin", "finance", "staff"].includes(role)) return { msg: "Pick a role." };
  if (!s(fd, "name") || !/^\S+@\S+\.\S+$/.test(email)) return { msg: "Name and a valid email are required." };
  if (password.length < 8) return { msg: "Password must be at least 8 characters." };
  if (get("SELECT id FROM users WHERE lower(email) = ?", email)) return { msg: "A user with that email already exists." };
  run("INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)", s(fd, "name", 120), email, bcrypt.hashSync(password, 10), role);
  await audit(`Added team member ${email} (${role})`);
  revalidatePath("/admin/team");
  return { ok: true, msg: `${email} can now sign in.` };
}

export async function removeUser(fd: FormData) {
  const me = await requireStaff(["admin"]);
  const id = n(fd, "id");
  if (id === me.userId) return;
  run("DELETE FROM users WHERE id = ?", id);
  await audit(`Removed user #${id}`);
  revalidatePath("/admin/team");
}
