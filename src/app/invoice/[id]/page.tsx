import { notFound, redirect } from "next/navigation";
import { InvoiceDocument } from "@/components/app/invoice-document";
import { PrintButton } from "./print-button";
import { getSession } from "@/lib/auth";
import { getInvoice } from "@/lib/invoices";

export const metadata = { title: "Invoice", robots: { index: false } };

export default async function PrintableInvoice({ params }: PageProps<"/invoice/[id]">) {
  const s = await getSession();
  if (!s) redirect("/login");
  const inv = getInvoice(Number((await params).id));
  if (!inv) notFound();
  // clients may only see their own, non-draft invoices
  if (s.role === "client" && (inv.client_id !== s.clientId || inv.status === "draft")) notFound();
  return (
    <div className="min-h-dvh bg-[#e9ebf0] px-4 py-10 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-6 flex max-w-4xl justify-end gap-2">
        <PrintButton />
      </div>
      <div className="mx-auto max-w-4xl">
        <InvoiceDocument inv={inv} />
      </div>
    </div>
  );
}
