import { ArrowRight, Check, Store } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { Reveal } from "@/components/site/motion";
import { ServiceVisual } from "@/components/site/mockups";
import { WhatsAppButton } from "@/components/site/whatsapp";
import { getI18n } from "@/lib/i18n-server";
import { getPairs } from "@/lib/site-data";

export async function DigikitStatus() {
  const { t } = await getI18n();
  return <span className="inline-flex shrink-0 items-center rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-medium text-ink">{t("digikit.status")}</span>;
}

/** Homepage: the two things Bengalot sells, side by side. */
export async function TwoLines() {
  const { t, href } = await getI18n();
  const lines = [
    { slug: "digikit", badge: t("home.saasBadge"), title: t("home.saasTitle"), desc: t("home.saasDesc"), path: "/products", cta: t("home.ctaProducts") },
    { slug: "websites", badge: t("home.buildBadge"), title: t("home.buildTitle"), desc: t("home.buildDesc"), path: "/services", cta: t("home.buildCta") },
  ];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
      {lines.map((l, i) => (
        <Reveal key={l.path} delay={i * 0.06}>
          <div className="card flex h-full flex-col overflow-hidden">
            <div className="border-b border-line bg-ink/[0.03] p-6 sm:p-10" aria-hidden><ServiceVisual slug={l.slug} /></div>
            <div className="flex flex-1 flex-col items-start p-6 sm:p-8">
              <div className="flex w-full flex-wrap items-center justify-between gap-3">
                <h3 className="text-2xl font-semibold tracking-tight">{l.title}</h3>
                <span className="text-sm text-muted">{l.badge}</span>
              </div>
              <p className="mb-6 mt-3 text-muted">{l.desc}</p>
              <ButtonLink href={href(l.path)} variant={i ? "secondary" : "primary"} className="mt-auto">{l.cta} <ArrowRight className="size-4" /></ButtonLink>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** What repeats today and what Digikit changes, row by row. */
export async function CompareRows() {
  const { t } = await getI18n();
  return (
    <div className="card overflow-hidden">
      <div className="hidden grid-cols-2 gap-8 border-b border-line px-6 py-3 text-sm font-medium text-muted sm:grid">
        <span>{t("digikit.beforeLabel")}</span><span>{t("digikit.afterLabel")}</span>
      </div>
      {getPairs(t, "digikit.compare").map((r) => (
        <div key={r.t} className="grid gap-2 border-b border-line px-6 py-5 last:border-0 sm:grid-cols-2 sm:gap-8">
          <p className="text-muted">{r.t}</p>
          <p className="flex items-start gap-2.5 font-medium"><Check className="mt-1 size-4 shrink-0 text-brand-2" aria-hidden /> {r.d}</p>
        </div>
      ))}
    </div>
  );
}

/** Homepage section introducing Digikit. */
export async function DigikitCompare() {
  const { t, href } = await getI18n();
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <DigikitStatus />
        <h2 className="mt-5 text-[1.9rem] font-semibold leading-[1.1] text-balance sm:text-5xl">{t("digikit.name")}</h2>
        <p className="mt-4 text-lg text-muted text-pretty">{t("digikit.card")}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={href("/products/digikit")} size="lg">{t("digikit.learn")} <ArrowRight className="size-4" /></ButtonLink>
          <WhatsAppButton size="lg" text={t("wa.digikit")} label={t("digikit.ctaWa")} />
        </div>
      </div>
      <div className="lg:col-span-7"><CompareRows /></div>
    </div>
  );
}

/** Slim row on the pricing page: SaaS products are billed monthly, not per project. */
export async function DigikitBand() {
  const { t, href } = await getI18n();
  return (
    <div className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand text-white"><Store className="size-6" /></span>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold">{t("digikit.name")}</h2>
        <p className="mt-1 text-sm text-muted">{t("digikit.pricing")}</p>
      </div>
      <ButtonLink href={href("/products/digikit")} variant="secondary">{t("digikit.learn")} <ArrowRight className="size-4" /></ButtonLink>
    </div>
  );
}
