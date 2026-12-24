import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { get } from "@/lib/db";
import { agencySettings, getI18n } from "@/lib/i18n-server";
import { getDesigns } from "@/lib/workflow";
import { cx } from "@/lib/format";
import { ChooseForm } from "./choose-form";

export const metadata: Metadata = { title: "Your free designs", robots: { index: false, follow: false } };

export default async function ProposalPage({ params }: PageProps<"/proposal/[token]">) {
  const { token } = await params;
  const { t } = await getI18n();
  if (!/^[\w-]{20,40}$/.test(token)) notFound();
  const p = get<{ id: number; name: string; stage: string; chosen_design_id: number | null; contact_name: string }>(
    "SELECT p.id, p.name, p.stage, p.chosen_design_id, c.contact_name FROM projects p JOIN clients c ON c.id = p.client_id WHERE p.proposal_token = ?",
    token,
  );
  if (!p) notFound();
  const designs = getDesigns(p.id).map((d) => ({ id: d.id, title: d.title, kind: d.kind, url: d.url, note: d.note }));
  const locked = !["design", "decision"].includes(p.stage);
  const flow = t.list("proposal.flow");
  const stepNow = p.stage === "design" ? 0 : p.stage === "decision" ? 1 : 2;

  return (
    <section className="relative overflow-hidden pb-10 pt-32 sm:pt-40">
      <div className="glow pointer-events-none absolute inset-0" />
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <Container className="relative">
        <div className="fade-up mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ink/[0.03] px-3 py-1 text-xs font-medium text-muted"><span className="size-1.5 rounded-full bg-brand-2" /> {t("proposal.eyebrow")}</span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{t("proposal.title", { name: p.contact_name.split(" ")[0] })}</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{t("proposal.desc", { project: p.name })}</p>
        </div>

        <ol className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-2">
          {flow.map((f, i) => (
            <li key={f} className={cx("flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs", i < stepNow ? "border-brand-2/40 text-brand-2" : i === stepNow ? "border-brand bg-brand/10 text-ink" : "border-line text-muted")}>
              <span className="font-mono">{i + 1}</span> {f}
            </li>
          ))}
        </ol>

        <div className="mt-12">
          {locked ? (
            <div className="card mx-auto max-w-xl p-10 text-center">
              <h2 className="text-2xl font-semibold">{t("proposal.lockedTitle")}</h2>
              <p className="mt-2 text-muted">{t("proposal.lockedDesc")}</p>
              <a href={agencySettings().wa(p.name)} target="_blank" rel="noreferrer" className="mt-6 inline-flex h-11 items-center rounded-full bg-ink px-6 font-medium text-bg">{t("proposal.portal")}</a>
            </div>
          ) : (
            <ChooseForm token={token} designs={designs} chosen={p.chosen_design_id} />
          )}
        </div>
      </Container>
    </section>
  );
}
