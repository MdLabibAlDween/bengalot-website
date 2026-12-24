/* eslint-disable @next/next/no-img-element -- private design files are served by our own route */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ExternalLink, FileText, Globe, Link2, Plus, Star, Trash2 } from "lucide-react";
import { Badge, PageHeader, Panel, btnPrimary, btnSecondary } from "@/components/app/shell";
import { all, get } from "@/lib/db";
import { getInvoice, listInvoices } from "@/lib/invoices";
import { cx, date, money } from "@/lib/format";
import { serviceName } from "@/lib/content";
import { STAGES, STAGE_INFO, getDesigns, type ProjectRow, type Subscription } from "@/lib/workflow";
import { siteOrigin } from "@/lib/origin";
import { waTo } from "@/lib/whatsapp";
import { addMilestone, toggleMilestone } from "../../actions";
import { requireStaff } from "@/lib/auth";
import { createShareLink, markDelivered, overrideStage, recordChoice, removeDesign, sendFinalInvoice, setLiveUrl } from "./workflow-actions";
import { CopyLink, DesignForm, HostingForm, ProofForm, QuoteForm } from "./pipeline-forms";
import { hostingTiers } from "@/lib/hosting";

type P = ProjectRow & { company: string; contact_name: string; phone: string | null; budget_cents: number; start_date: string | null; due_date: string | null; description: string | null };

function StepCard({ n, title, active, done, children }: { n: number; title: string; active: boolean; done: boolean; children: React.ReactNode }) {
  return (
    <section className={cx("rounded-2xl border bg-surface/60", active ? "border-brand/50 shadow-[0_0_0_1px_color-mix(in_oklab,var(--brand)_35%,transparent)]" : "border-line")}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className={cx("grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold", done ? "bg-brand-2 text-bg" : active ? "bg-brand text-white" : "bg-ink/10 text-muted")}>
          {done ? <Check className="size-4" /> : n}
        </span>
        <h2 className="text-sm font-semibold">{title}</h2>
        {active && <span className="ml-auto rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-medium text-brand">Next step</span>}
      </div>
      {children}
    </section>
  );
}

export default async function ProjectDetail({ params }: PageProps<"/admin/projects/[id]">) {
  const session = await requireStaff();
  const role = session.role;
  const canManageProject = role === "admin" || role === "staff";
  const canInvoice = role === "admin" || role === "finance";
  const isAdmin = role === "admin";
  const id = Number((await params).id);
  const p = get<P>("SELECT p.*, c.company, c.contact_name, c.phone FROM projects p JOIN clients c ON c.id = p.client_id WHERE p.id = ?", id);
  if (!p) notFound();
  const stageIdx = STAGES.indexOf(p.stage);
  const designs = getDesigns(id);
  const ms = all<{ id: number; title: string; due_date: string | null; done: number }>("SELECT * FROM milestones WHERE project_id = ? ORDER BY due_date, id", id);
  const invoices = listInvoices(p.client_id).filter((i) => i.project_id === id);
  // only old projects have an advance; whatever they paid is deducted from the bill
  const adv = p.advance_invoice_id ? getInvoice(p.advance_invoice_id) : null;
  const fin = p.final_invoice_id ? getInvoice(p.final_invoice_id) : null;
  const sub = get<Subscription>("SELECT * FROM subscriptions WHERE project_id = ? AND status != 'cancelled' ORDER BY id DESC", id);
  const portalUser = get<{ email: string }>("SELECT email FROM users WHERE client_id = ?", p.client_id);
  const origin = await siteOrigin();
  const proposalUrl = p.proposal_token ? `${origin}/proposal/${p.proposal_token}` : null;
  const first = p.contact_name.split(" ")[0];
  const waDesigns = proposalUrl
    ? waTo(p.phone, `Hi ${first}! 👋 Your free design samples for ${p.name} are ready.\n\nHave a look and pick the one you like — you can also tell us what to change:\n${proposalUrl}\n\nNo payment needed at this stage 😊`)
    : null;
  const waProof = p.proof_video_url
    ? waTo(p.phone, `Hi ${first}! 👋 ${p.name} is ready.\n\nThis tutorial video shows your finished software working:\n${p.proof_video_url}${p.preview_url ? `\n\nTry it yourself: ${p.preview_url}` : ""}\n\nAfter you've watched it, you can pay here and we'll hand it over: ${origin}/portal/projects`)
    : null;
  const money2 = (c: number | null | undefined) => money(c ?? 0, p.currency);
  const step = (i: number) => ({ active: stageIdx === i, done: stageIdx > i });
  const isActive = (s: string) => p.stage === s;
  const advancePaid = adv && adv.status !== "void" ? adv.paid : 0;
  const remaining = Math.max(0, (p.quote_cents ?? 0) - advancePaid);
  const canBill = stageIdx >= 3 && !!p.proof_video_url;

  return (
    <>
      <PageHeader
        title={p.name}
        desc={`${p.company} · ${serviceName(p.service)}`}
        actions={
          <>
            <Link href={`/admin/clients/${p.client_id}`} className={btnSecondary}>View client</Link>
            {canInvoice && <Link href={`/admin/invoices/new?client=${p.client_id}&project=${id}`} className={btnSecondary}><Plus className="size-4" /> Other invoice</Link>}
          </>
        }
      />

      {/* pipeline tracker */}
      <div className="mb-6 overflow-x-auto rounded-2xl border border-line bg-surface/60 p-4 [scrollbar-width:none]">
        <ol className="flex min-w-[720px] items-center">
          {STAGES.map((s, i) => (
            <li key={s} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1.5 text-center">
                <span className={cx("grid size-8 place-items-center rounded-full border text-xs font-semibold", i < stageIdx ? "border-brand-2 bg-brand-2 text-bg" : i === stageIdx ? "border-brand bg-brand text-white shadow-[0_0_16px_-2px_var(--brand)]" : "border-line text-muted")}>
                  {i < stageIdx ? <Check className="size-4" /> : i + 1}
                </span>
                <span className={cx("text-[11px] font-medium", i === stageIdx ? "text-ink" : "text-muted")}>{STAGE_INFO[s].label}</span>
              </div>
              {i < STAGES.length - 1 && <span className={cx("mx-2 mb-5 h-px flex-1", i < stageIdx ? "bg-brand-2" : "bg-line")} />}
            </li>
          ))}
        </ol>
        <p className="mt-3 rounded-lg bg-brand/10 px-3 py-2 text-sm"><span className="font-medium text-brand">Next:</span> {STAGE_INFO[p.stage].staff}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* 1. FREE DESIGNS */}
          <StepCard n={1} title="Free demo & design samples" {...step(0)}>
            {designs.length > 0 ? (
              <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {designs.map((d) => (
                  <div key={d.id} className={cx("overflow-hidden rounded-xl border", p.chosen_design_id === d.id ? "border-brand-2 ring-2 ring-brand-2/30" : "border-line")}>
                    <a href={d.kind === "link" ? d.url! : `/files/design/${d.id}`} target="_blank" rel="noreferrer" className="block aspect-[4/3] bg-ink/[0.04]">
                      {d.kind === "image" ? (
                        <img src={`/files/design/${d.id}`} alt={d.title} className="size-full object-cover object-top" loading="lazy" />
                      ) : (
                        <span className="grid size-full place-items-center text-muted">{d.kind === "pdf" ? <FileText className="size-8" /> : <Globe className="size-8" />}</span>
                      )}
                    </a>
                    <div className="flex items-start gap-2 p-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{d.title}</p>
                        <p className="text-[11px] uppercase text-muted">{d.kind}{p.chosen_design_id === d.id && <span className="ml-1 text-brand-2">· chosen</span>}</p>
                      </div>
                      {canManageProject && <form action={removeDesign}><input type="hidden" name="id" value={d.id} /><button className="text-muted hover:text-red-400" aria-label="Remove design"><Trash2 className="size-3.5" /></button></form>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="p-4 text-sm text-muted">No design samples yet. Upload images / a PDF, or add links to demo websites.</p>
            )}
            {canManageProject && <DesignForm projectId={id} />}
            <div className="flex flex-wrap items-center gap-2 border-t border-line p-4">
              {proposalUrl ? (
                <>
                  <Link2 className="size-4 text-muted" />
                  <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted">{proposalUrl}</span>
                  <CopyLink url={proposalUrl} />
                  <a href={proposalUrl} target="_blank" rel="noreferrer" className={btnSecondary}><ExternalLink className="size-4" /> Open</a>
                  {canManageProject && (waDesigns ? (
                    <a href={waDesigns} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 text-sm font-medium text-[#04210f]">Send designs on WhatsApp</a>
                  ) : (
                    <span className="text-xs text-amber-300/80">Add the client&apos;s phone to send on WhatsApp</span>
                  ))}
                </>
              ) : canManageProject ? (
                <form action={createShareLink}>
                  <input type="hidden" name="project_id" value={id} />
                  <button className={btnPrimary} disabled={designs.length === 0}><Link2 className="size-4" /> Create private proposal link</button>
                </form>
              ) : (
                <span className="text-xs text-muted">No proposal link yet.</span>
              )}
            </div>
          </StepCard>

          {/* 2. CLIENT'S DECISION */}
          <StepCard n={2} title="Client confirms the demo" active={isActive("decision") && !p.decided_at} done={!!p.decided_at}>
            <div className="space-y-3 p-4 text-sm">
              {p.decided_at ? (
                <div className="rounded-xl border border-brand-2/30 bg-brand-2/5 p-3">
                  <p className="flex items-center gap-1.5 font-medium"><Star className="size-4 text-brand-2" /> {designs.find((d) => d.id === p.chosen_design_id)?.title ?? "Design chosen"} <span className="font-normal text-muted">· {date(p.decided_at)}</span></p>
                  {p.customization && <p className="mt-2 whitespace-pre-wrap text-muted">{p.customization}</p>}
                </div>
              ) : (
                <p className="text-muted">Waiting for the client to pick a design on their proposal page. If they told you on WhatsApp, record it here:</p>
              )}
              {designs.length > 0 && canManageProject && (
                <form action={recordChoice} className="grid gap-2 sm:grid-cols-[1fr_auto]">
                  <input type="hidden" name="project_id" value={id} />
                  <select name="design_id" defaultValue={p.chosen_design_id ?? ""} className="input">
                    <option value="">— Chosen design —</option>
                    {designs.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
                  </select>
                  <button className={btnSecondary}>Save choice</button>
                  <textarea name="customization" rows={2} placeholder="Customization the client asked for (optional)" className="input sm:col-span-2" defaultValue="" />
                </form>
              )}
            </div>
          </StepCard>

          {/* 3. PRICE + START */}
          <StepCard n={3} title="Agree the price & start building" active={isActive("decision") && !!p.decided_at} done={stageIdx > 1}>
            <QuoteForm key={`${p.quote_cents}-${p.stage}`} projectId={id} quote={p.quote_cents} currency={p.currency} locked={!!fin && fin.status !== "void"} canStart={stageIdx < 2} />
          </StepCard>

          {/* 4. BUILD + PROOF VIDEO */}
          <StepCard n={4} title="Build it & send the tutorial video" active={isActive("building") || (isActive("preview") && !p.proof_video_url)} done={stageIdx > 2 && !!p.proof_video_url}>
            {stageIdx < 2 ? (
              <p className="p-4 text-sm text-muted">Start building first (step 3).</p>
            ) : (
              canManageProject && <ProofForm key={p.proof_video_url ?? ""} projectId={id} video={p.proof_video_url} url={p.preview_url} />
            )}
            {p.proof_video_url && (
              <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3 text-sm">
                <a href={p.proof_video_url} target="_blank" rel="noreferrer" className={btnSecondary}><ExternalLink className="size-4" /> Watch video</a>
                {waProof ? (
                  <a href={waProof} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 text-sm font-medium text-[#04210f]">Send video on WhatsApp</a>
                ) : (
                  <span className="text-xs text-amber-300/80">Add the client&apos;s phone to send on WhatsApp</span>
                )}
                {p.client_approved_at && <span className="text-emerald-400">✓ Client confirmed the video on {date(p.client_approved_at)}</span>}
              </div>
            )}
          </StepCard>

          {/* 5. BILL */}
          <StepCard n={5} title="Bill & handover" active={isActive("final") || (isActive("preview") && !!p.proof_video_url)} done={stageIdx > 4}>
            <div className="space-y-3 p-4 text-sm">
              {fin ? (
                <div className="flex flex-wrap items-center gap-3">
                  {canInvoice ? <Link href={`/admin/invoices/${fin.id}`} className="font-medium hover:text-brand">{fin.number}</Link> : <span className="font-medium">{fin.number}</span>}
                  <span className="tabular-nums">{money2(fin.total)}</span>
                  <Badge status={fin.displayStatus} />
                </div>
              ) : p.quote_cents ? (
                remaining <= 0 ? (
                  <div>
                    <p className="text-muted">This project is already fully paid. No bill is needed.</p>
                    {p.stage === "preview" && canManageProject ? (
                      <form action={markDelivered} className="mt-3">
                        <input type="hidden" name="project_id" value={id} />
                        <button className={btnPrimary}>Mark delivered</button>
                      </form>
                    ) : p.stage !== "preview" ? (
                      <p className="mt-2 text-xs text-muted">Send the tutorial video first, then mark the project delivered.</p>
                    ) : (
                      <p className="mt-2 text-xs text-muted">Ask an admin or staff member to mark this project delivered.</p>
                    )}
                  </div>
                ) : canInvoice ? (
                  <form action={sendFinalInvoice}>
                    <input type="hidden" name="project_id" value={id} />
                    <p className="mb-3 text-muted">Bills {money2(remaining)}{advancePaid > 0 && ` (price ${money2(p.quote_cents)} minus ${money2(advancePaid)} already paid)`}.</p>
                    <button className={btnPrimary} disabled={!canBill}>Send bill</button>
                    {!canBill && <p className="mt-2 text-xs text-muted">Send the tutorial video first. The client only pays after seeing it.</p>}
                  </form>
                ) : (
                  <p className="text-muted">{money2(remaining)} is billed after the client has the tutorial video.</p>
                )
              ) : (
                <p className="text-muted">Set the price first.</p>
              )}
              {!portalUser && p.quote_cents && (
                <p className="text-xs text-amber-300/80">
                  The client has no portal login yet — <Link href={`/admin/clients/${p.client_id}`} className="underline">create it</Link> so they can pay online.
                </p>
              )}
              {canManageProject && (
                <form action={setLiveUrl} className="flex gap-2 border-t border-line pt-3">
                  <input type="hidden" name="project_id" value={id} />
                  <input name="live_url" type="url" defaultValue={p.live_url ?? ""} placeholder="Live website URL after handover" className="input flex-1" />
                  <button className={btnSecondary}>Save</button>
                </form>
              )}
            </div>
          </StepCard>

          {/* 7. HOSTING */}
          <StepCard n={6} title="Hosting & management (monthly, optional)" active={isActive("delivered") && !sub} done={!!sub}>
            {sub ? (
              <div className="flex flex-wrap items-center gap-3 p-4 text-sm">
                <Badge status={sub.status === "active" ? "paid" : sub.status === "paused" ? "on_hold" : "void"}>{sub.status}</Badge>
                <span className="font-medium">{money(sub.amount_cents, sub.currency)} / month</span>
                <span className="text-muted">Next bill {date(sub.next_bill_date)}</span>
                <Link href="/admin/subscriptions" className="ml-auto text-brand hover:underline">Manage</Link>
              </div>
            ) : canInvoice ? (
              <HostingForm projectId={id} tiers={hostingTiers()} currency={p.currency} projectName={p.name} />
            ) : (
              <p className="p-4 text-sm text-muted">Monthly hosting is set up by admin or finance after delivery.</p>
            )}
          </StepCard>
        </div>

        <div className="space-y-6">
          <Panel title="Summary">
            <dl className="space-y-2 p-5 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Stage</dt><dd className="font-medium">{STAGE_INFO[p.stage].label}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Project price</dt><dd className="tabular-nums">{p.quote_cents ? money2(p.quote_cents) : "—"}</dd></div>
              {canInvoice && advancePaid > 0 && <div className="flex justify-between"><dt className="text-muted">Already paid</dt><dd className="tabular-nums">{money2(advancePaid)}</dd></div>}
              {canInvoice && <div className="flex justify-between"><dt className="text-muted">Bill</dt><dd className="tabular-nums">{fin ? `${money2(fin.paid)} / ${money2(fin.total)}` : "—"}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Portal login</dt><dd>{portalUser ? <span className="text-emerald-400">active</span> : <Link href={`/admin/clients/${p.client_id}`} className="text-brand hover:underline">create</Link>}</dd></div>
              {p.preview_url && <div className="flex justify-between gap-2"><dt className="text-muted">Live link</dt><dd className="truncate"><a href={p.preview_url} target="_blank" rel="noreferrer" className="text-brand hover:underline">{p.preview_url.replace(/^https?:\/\//, "")}</a></dd></div>}
              {p.live_url && <div className="flex justify-between gap-2"><dt className="text-muted">Live</dt><dd className="truncate"><a href={p.live_url} target="_blank" rel="noreferrer" className="text-brand hover:underline">{p.live_url.replace(/^https?:\/\//, "")}</a></dd></div>}
            </dl>
          </Panel>

          {canInvoice && <Panel title="Invoices">
            {invoices.length === 0 ? <p className="p-5 text-sm text-muted">None yet.</p> : (
              <ul className="divide-y divide-line">
                {invoices.map((i) => (
                  <li key={i.id}>
                    <Link href={`/admin/invoices/${i.id}`} className="flex items-center gap-2 px-5 py-3 text-sm hover:bg-ink/[0.02]">
                      <span className="font-medium">{i.number}</span>
                      <span className="text-xs capitalize text-muted">{i.kind}</span>
                      <span className="ml-auto tabular-nums">{money(i.total, i.currency)}</span>
                      <Badge status={i.displayStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>}

          <Panel title="Milestones">
            <ul className="divide-y divide-line">
              {ms.map((m) => (
                <li key={m.id} className="flex items-center gap-3 px-5 py-2.5">
                  {canManageProject ? (
                    <form action={toggleMilestone}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="project_id" value={id} />
                      <button className={cx("grid size-5 place-items-center rounded-md border", m.done ? "border-brand-2 bg-brand-2 text-bg" : "border-line")} aria-label="Toggle milestone">{!!m.done && <Check className="size-3.5" />}</button>
                    </form>
                  ) : (
                    <span className={cx("grid size-5 place-items-center rounded-md border", m.done ? "border-brand-2 bg-brand-2 text-bg" : "border-line")} aria-label="Milestone done">{!!m.done && <Check className="size-3.5" />}</span>
                  )}
                  <span className={cx("flex-1 text-sm", !!m.done && "text-muted line-through")}>{m.title}</span>
                  <span className="text-xs text-muted">{date(m.due_date)}</span>
                </li>
              ))}
            </ul>
            {canManageProject && (
              <form action={addMilestone} className="flex gap-2 border-t border-line p-3">
                <input type="hidden" name="project_id" value={id} />
                <input name="title" placeholder="New milestone" required className="input flex-1" />
                <button className={btnSecondary}>Add</button>
              </form>
            )}
          </Panel>

          {isAdmin && (
            <Panel title="Move stage manually (admin)">
              <form action={overrideStage} className="flex gap-2 p-4">
                <input type="hidden" name="project_id" value={id} />
                <select name="stage" defaultValue={p.stage} className="input flex-1">
                  {STAGES.map((s) => <option key={s} value={s}>{STAGE_INFO[s].label}</option>)}
                </select>
                <button className={btnSecondary}>Move</button>
              </form>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
