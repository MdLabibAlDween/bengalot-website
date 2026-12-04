import Link from "next/link";
import { Badge, Empty, PageHeader, Panel, td, th } from "@/components/app/shell";
import { requireClient } from "@/lib/auth";
import { listInvoices } from "@/lib/invoices";
import { date, money } from "@/lib/format";

export default async function PortalInvoices() {
  const s = await requireClient();
  const invoices = listInvoices(s.clientId).filter((i) => i.status !== "draft");
  return (
    <>
      <PageHeader title="Invoices" desc="View, download and pay your invoices." />
      <Panel>
        {invoices.length === 0 ? <Empty>No invoices yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line"><tr><th className={th}>Invoice</th><th className={th}>Issued</th><th className={th}>Due</th><th className={`${th} text-right`}>Total</th><th className={`${th} text-right`}>Balance</th><th className={th}>Status</th><th /></tr></thead>
              <tbody className="divide-y divide-line">
                {invoices.map((i) => (
                  <tr key={i.id} className="hover:bg-ink/[0.02]">
                    <td className={td}><Link href={`/portal/invoices/${i.id}`} className="font-medium hover:text-brand">{i.number}</Link><span className="block text-xs text-muted">{i.project_name ?? i.notes ?? ""}</span></td>
                    <td className={`${td} text-muted`}>{date(i.issue_date)}</td>
                    <td className={`${td} text-muted`}>{date(i.due_date)}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(i.total, i.currency)}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(i.balance, i.currency)}</td>
                    <td className={td}><Badge status={i.displayStatus} /></td>
                    <td className={`${td} text-right`}>
                      <Link href={`/portal/invoices/${i.id}`} className="text-sm text-brand hover:underline">{i.balance > 0 && i.status !== "void" ? "Pay now" : "View"}</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
