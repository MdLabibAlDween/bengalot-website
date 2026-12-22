import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { getI18n } from "@/lib/i18n-server";
import { linkByToken, linkSamples } from "@/lib/samples";
import { AnswerForm } from "./answer-form";

export const metadata: Metadata = { title: "Samples", robots: { index: false, follow: false } };

export default async function SamplesLinkPage({ params }: PageProps<"/samples/[token]">) {
  const { token } = await params;
  const l = linkByToken(token);
  if (!l) notFound();
  const { t } = await getI18n();
  return (
    <section className="relative overflow-hidden pb-16 pt-32 sm:pt-40">
      <div className="glow pointer-events-none absolute inset-0" />
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <Container className="relative">
        <div className="fade-up mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-muted">{l.project ?? t("samples.eyebrow")}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{t("samples.title", { name: l.name })}</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{t("samples.desc")}</p>
          {l.message && <p className="card mx-auto mt-6 max-w-xl whitespace-pre-wrap p-5 text-left">{l.message}</p>}
        </div>
        <div className="mt-12">
          <AnswerForm
            token={token}
            samples={linkSamples(l.id).map(({ id, title, kind, url, note }) => ({ id, title, kind, url, note }))}
            saved={{ answered: !!l.decided_at, pick: l.chosen_id, none: !!l.wants_none, add: l.add_text ?? "", remove: l.remove_text ?? "" }}
          />
        </div>
      </Container>
    </section>
  );
}
