import { PageHeader } from "@/components/app/shell";
import { all, get } from "@/lib/db";
import { addDays, today } from "@/lib/format";
import { serviceName } from "@/lib/content";
import { requireStaff } from "@/lib/auth";
import { InvoiceForm } from "../invoice-form";

export default async function NewInvoice({ searchParams }: PageProps<"/admin/invoices/new">) {
  await requireStaff(["admin", "finance"]);
  const sp = await searchParams;
  const clients = all<{ id: number; company: string }>("SELECT id, company FROM clients ORDER BY company");
  const projects = all<{ id: number; name: string; client_id: number }>("SELECT id, name, client_id FROM projects ORDER BY name");
  const projectId = Number(sp.project) || null;
  const project = projectId ? get<{ currency: string }>("SELECT currency FROM projects WHERE id = ?", projectId) : undefined;
  const lead = Number(sp.lead)
    ? get<{ service: string | null; quote_cents: number | null; quote_currency: string; quote_note: string | null }>("SELECT service, quote_cents, quote_currency, quote_note FROM leads WHERE id = ?", Number(sp.lead))
    : undefined;
  const quoted = lead?.quote_cents ? lead : undefined;
  return (
    <>
      <PageHeader
        title="New invoice"
        desc={quoted ? "Pre-filled with the 10% advance of the quote agreed on WhatsApp — adjust as needed." : "Invoice numbers are assigned automatically (BSA-YYYY-0001)."}
      />
      <InvoiceForm
        clients={clients}
        projects={projects}
        init={{
          client_id: Number(sp.client) || undefined,
          project_id: projectId,
          issue_date: today(),
          due_date: addDays(today(), quoted ? 3 : 14),
          currency: quoted?.quote_currency ?? project?.currency ?? "BDT",
          tax_rate: 0,
          discount: 0,
          notes: quoted ? `10% advance as agreed on WhatsApp. ${quoted.quote_note ?? ""}`.trim() : "Thank you for your business!",
          items: quoted
            ? [{ description: `${serviceName(quoted.service)} — 10% advance (total quote ${(quoted.quote_cents! / 100).toLocaleString("en-IN")} ${quoted.quote_currency})`, quantity: 1, unit: Math.round(quoted.quote_cents! / 10) / 100 }]
            : [],
        }}
      />
    </>
  );
}
