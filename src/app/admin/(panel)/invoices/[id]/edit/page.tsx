import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/app/shell";
import { all } from "@/lib/db";
import { getInvoice } from "@/lib/invoices";
import { requireStaff } from "@/lib/auth";
import { InvoiceForm } from "../../invoice-form";

export default async function EditInvoice({ params }: PageProps<"/admin/invoices/[id]/edit">) {
  await requireStaff(["admin", "finance"]);
  const id = Number((await params).id);
  const inv = getInvoice(id);
  if (!inv) notFound();
  if (inv.status !== "draft") redirect(`/admin/invoices/${id}`);
  const clients = all<{ id: number; company: string }>("SELECT id, company FROM clients ORDER BY company");
  const projects = all<{ id: number; name: string; client_id: number }>("SELECT id, name, client_id FROM projects ORDER BY name");
  return (
    <>
      <PageHeader title={`Edit ${inv.number}`} />
      <InvoiceForm
        clients={clients}
        projects={projects}
        init={{
          id,
          client_id: inv.client_id,
          project_id: inv.project_id,
          issue_date: inv.issue_date,
          due_date: inv.due_date,
          currency: inv.currency,
          tax_rate: inv.tax_rate,
          discount: inv.discount_cents / 100,
          notes: inv.notes ?? "",
          items: inv.items.map((i) => ({ description: i.description, quantity: i.quantity, unit: i.unit_cents / 100 })),
        }}
      />
    </>
  );
}
