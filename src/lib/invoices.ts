import "server-only";
import { all, get } from "./db";
import { today } from "./format";

export type InvoiceRow = {
  id: number;
  number: string;
  client_id: number;
  project_id: number | null;
  issue_date: string;
  due_date: string;
  status: string;
  currency: string;
  tax_rate: number;
  discount_cents: number;
  notes: string | null;
  company: string;
  contact_name: string;
  email: string;
  address: string | null;
  country: string | null;
  project_name: string | null;
  kind: "advance" | "final" | "subscription" | "other";
  subscription_id: number | null;
  period: string | null;
};
export type Item = { id: number; description: string; quantity: number; unit_cents: number };
export type Payment = { id: number; amount_cents: number; method: string; reference: string | null; paid_at: string };

export type InvoiceFull = InvoiceRow & {
  items: Item[];
  payments: Payment[];
  subtotal: number;
  tax: number;
  total: number;
  paid: number;
  balance: number;
  displayStatus: DisplayStatus;
};

export type DisplayStatus = "draft" | "sent" | "partial" | "paid" | "overdue" | "void";

export function computeTotals(items: Pick<Item, "quantity" | "unit_cents">[], taxRate: number, discount: number) {
  const subtotal = Math.round(items.reduce((s, i) => s + i.quantity * i.unit_cents, 0));
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round((taxable * taxRate) / 100);
  return { subtotal, tax, total: taxable + tax };
}

export function displayStatus(status: string, due: string, balance: number): DisplayStatus {
  if (status === "void" || status === "draft") return status;
  if (balance <= 0) return "paid";
  if (due < today()) return "overdue";
  return status === "partial" ? "partial" : "sent";
}

const BASE = `SELECT i.*, c.company, c.contact_name, c.email, c.address, c.country, p.name AS project_name
  FROM invoices i JOIN clients c ON c.id = i.client_id LEFT JOIN projects p ON p.id = i.project_id`;

function hydrate(row: InvoiceRow): InvoiceFull {
  const items = all<Item>("SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id", row.id);
  const payments = all<Payment>("SELECT * FROM payments WHERE invoice_id = ? ORDER BY paid_at", row.id);
  const t = computeTotals(items, row.tax_rate, row.discount_cents);
  const paid = payments.reduce((s, p) => s + p.amount_cents, 0);
  const balance = Math.max(0, t.total - paid);
  return { ...row, items, payments, ...t, paid, balance, displayStatus: displayStatus(row.status, row.due_date, balance) };
}

export function getInvoice(id: number) {
  const row = get<InvoiceRow>(`${BASE} WHERE i.id = ?`, id);
  return row ? hydrate(row) : null;
}

export function listInvoices(clientId?: number) {
  const rows = clientId
    ? all<InvoiceRow>(`${BASE} WHERE i.client_id = ? ORDER BY i.issue_date DESC, i.id DESC`, clientId)
    : all<InvoiceRow>(`${BASE} ORDER BY i.issue_date DESC, i.id DESC`);
  return rows.map(hydrate);
}

export function nextInvoiceNumber() {
  const year = new Date().getUTCFullYear();
  const last = get<{ number: string }>(
    "SELECT number FROM invoices WHERE number LIKE ? ORDER BY number DESC LIMIT 1",
    `BSA-${year}-%`,
  );
  const n = last ? Number(last.number.split("-")[2]) + 1 : 1;
  return `BSA-${year}-${String(n).padStart(4, "0")}`;
}
