import Link from "next/link";
import { Mail, Phone, Trash2 } from "lucide-react";
import { Badge, Empty, PageHeader } from "@/components/app/shell";
import { all } from "@/lib/db";
import { date, cx } from "@/lib/format";
import { serviceName } from "@/lib/content";
import { money } from "@/lib/format";
import { waTo } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { convertLead, deleteLead, setLeadStatus } from "../actions";
import { requireStaff } from "@/lib/auth";
import { QuoteForm } from "./quote-form";

type Lead = { id: number; name: string; email: string; company: string | null; phone: string | null; service: string | null; budget: string | null; timeline: string | null; message: string | null; status: string; source: string; client_id: number | null; created_at: string; preferred_contact: string; quote_cents: number | null; quote_currency: string; quote_note: string | null; quoted_at: string | null };

const columns = ["new", "contacted", "proposal", "negotiation", "won", "lost"];

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  const session = await requireStaff();
  const role = session.role;
  const canManageLeads = role === "admin" || role === "staff";
  const canInvoice = role === "admin" || role === "finance";
  const view = (await searchParams).view === "list" ? "list" : "board";
  const leads = all<Lead>("SELECT * FROM leads ORDER BY created_at DESC");

  const card = (l: Lead) => (
    <div key={l.id} className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{l.name}</p>
          <p className="truncate text-xs text-muted">{l.company ?? "—"} · {l.source}</p>
        </div>
        {role === "admin" && (
          <form action={deleteLead}>
            <input type="hidden" name="id" value={l.id} />
            <button className="text-muted hover:text-red-400" aria-label="Delete lead"><Trash2 className="size-3.5" /></button>
          </form>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-md bg-brand/10 px-2 py-0.5 text-brand">{serviceName(l.service)}</span>
        {l.budget && <span className="rounded-md bg-ink/5 px-2 py-0.5 text-muted">{l.budget}</span>}
        {l.timeline && <span className="rounded-md bg-ink/5 px-2 py-0.5 text-muted">{l.timeline}</span>}
      </div>
      {l.message && <p className="mt-3 line-clamp-3 text-sm text-muted">{l.message}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        {waTo(l.phone) && (
          <a href={waTo(l.phone, `Hi ${l.name.split(" ")[0]}, this is Bengalot Software 👋 Thanks for your enquiry about ${serviceName(l.service)}! A few quick questions so we can send your quote:`)!} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-md bg-[#25D366]/15 px-2 py-1 font-medium text-[#25D366] hover:bg-[#25D366]/25">
            <WhatsAppIcon className="size-3.5" /> WhatsApp
          </a>
        )}
        <a href={`mailto:${l.email}`} className="flex items-center gap-1 rounded-md bg-ink/5 px-2 py-1 hover:text-ink"><Mail className="size-3.5" /> Email</a>
        {l.phone && <span className="flex items-center gap-1"><Phone className="size-3.5" /> {l.phone}</span>}
        <span className="ml-auto">{date(l.created_at)}</span>
      </div>
      {l.preferred_contact === "whatsapp" && l.phone && l.source !== "newsletter" && <p className="mt-2 text-[11px] text-[#25D366]/80">Prefers WhatsApp</p>}
      {l.quote_cents ? (
        <div className="mt-3 rounded-lg border border-brand/30 bg-brand/5 p-2.5 text-xs">
          <div className="flex items-center justify-between"><span className="text-muted">Quoted</span><span className="font-semibold">{money(l.quote_cents, l.quote_currency)}</span></div>
          {l.quote_note && <p className="mt-1 text-muted">{l.quote_note}</p>}
          {l.client_id && canInvoice && <Link href={`/admin/invoices/new?client=${l.client_id}&lead=${l.id}`} className="mt-2 inline-block text-brand hover:underline">Create invoice from quote →</Link>}
        </div>
      ) : null}
      {l.source !== "newsletter" && (
        <details className="mt-3 rounded-lg border border-line p-2.5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="cursor-pointer list-none text-xs font-medium">{l.quote_cents ? "Update quote" : "+ Log a quote"}</summary>
          <div className="mt-2">
            <QuoteForm id={l.id} name={l.name} phone={l.phone} service={serviceName(l.service)} amount={l.quote_cents ?? undefined} currency={l.quote_currency} note={l.quote_note} />
          </div>
        </details>
      )}
      <div className="mt-3 flex gap-2 border-t border-line pt-3">
        {canManageLeads ? (
          <form action={setLeadStatus} className="flex-1">
            <input type="hidden" name="id" value={l.id} />
            <select name="status" defaultValue={l.status} className="input !h-8 !py-0 !text-xs">
              {columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button className="mt-2 w-full rounded-lg border border-line py-1.5 text-xs hover:bg-ink/5">Update</button>
          </form>
        ) : (
          <div className="flex-1"><Badge status={l.status} /></div>
        )}
        {l.client_id ? (
          <Link href={`/admin/clients/${l.client_id}`} className="self-end rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-400">Client →</Link>
        ) : l.source !== "newsletter" && canManageLeads ? (
          <form action={convertLead} className="self-end">
            <input type="hidden" name="id" value={l.id} />
            <button className="rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium text-bg">Convert</button>
          </form>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      <PageHeader
        title="Leads"
        desc="Every enquiry from the website, estimator and newsletter lands here."
        actions={
          <div className="flex rounded-lg border border-line p-0.5 text-sm">
            {(["board", "list"] as const).map((v) => (
              <Link key={v} href={`/admin/leads?view=${v}`} className={cx("rounded-md px-3 py-1.5 capitalize", view === v ? "bg-ink/10" : "text-muted")}>{v}</Link>
            ))}
          </div>
        }
      />
      {leads.length === 0 ? (
        <Empty>No leads yet.</Empty>
      ) : view === "board" ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
          <div className="grid min-w-[1200px] grid-cols-6 gap-4">
            {columns.map((c) => {
              const items = leads.filter((l) => l.status === c);
              return (
                <div key={c} className="rounded-2xl border border-line bg-ink/[0.015] p-3">
                  <div className="mb-3 flex items-center justify-between px-1"><Badge status={c} /><span className="text-xs text-muted">{items.length}</span></div>
                  <div className="space-y-3">{items.map(card)}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{leads.map(card)}</div>
      )}
    </>
  );
}
