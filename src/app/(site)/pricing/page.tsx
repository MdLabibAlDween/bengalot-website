import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/ui";
import { DigikitBand } from "@/components/site/digikit";
import { SwipeRow } from "@/components/site/swipe-row";
import { PaymentLogos } from "@/components/site/payment-logos";
import { cx } from "@/lib/format";
import { Estimator } from "@/components/site/estimator";
import { CtaBand, PageHero, Section, SectionHeading, SiteFaq } from "@/components/site/sections";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getServices } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("pricing.eyebrow"), description: t("pricing.desc"), alternates: alternates(lang, "/pricing") };
}

export default async function PricingPage() {
  const { t, href } = await getI18n();
  return (
    <>
      <PageHero eyebrow={t("pricing.eyebrow")} title={<>{t("pricing.titleA")} <span className="text-gradient">{t("pricing.titleB")}</span></>} desc={t("pricing.desc")} />
      <Section className="!mt-4"><Estimator /></Section>
      <Section className="!mt-14"><DigikitBand /></Section>
      <Section>
        <SectionHeading eyebrow={t("pricing.tableEyebrow")} title={t("pricing.tableTitle")} />
        {/* phones: swipeable price cards */}
        <div className="mt-10 md:hidden">
          <SwipeRow label={t("pricing.tableTitle")}>
            {getServices(t).map((s) => (
              <Link key={s.slug} href={href(`/services/${s.slug}#packages`)} className="card flex h-full flex-col p-6">
                <span className={cx("grid size-11 place-items-center rounded-xl bg-gradient-to-br text-white", s.accent)}><Icon name={s.icon} className="size-5" /></span>
                <span className="mt-4 text-lg font-semibold">{s.short}</span>
                <span className="mt-1 line-clamp-3 text-sm text-muted">{s.tagline}</span>
                <span className="mt-5 text-xs uppercase tracking-wider text-muted">{t("common.startingAt")}</span>
                <span className="text-3xl font-semibold tracking-tight">{s.from}</span>
                <span className="mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-line text-sm font-medium">{t("common.explore")} <ArrowRight className="size-4" /></span>
              </Link>
            ))}
          </SwipeRow>
        </div>
        {/* tablet / PC: list */}
        <div className="mt-12 hidden overflow-hidden rounded-2xl border border-line md:block">
          {getServices(t).map((s) => (
            <Link key={s.slug} href={href(`/services/${s.slug}#packages`)} className="flex items-center gap-4 border-b border-line px-6 py-4 transition last:border-0 hover:bg-ink/[0.02]">
              <Icon name={s.icon} className="size-5 shrink-0 text-brand" />
              <span className="font-medium">{s.short}</span>
              <span className="hidden text-sm text-muted md:inline">{s.tagline}</span>
              <span className="ml-auto whitespace-nowrap text-sm">{t("common.from")} <span className="font-semibold">{s.from}</span></span>
            </Link>
          ))}
        </div>
      </Section>
      <Section className="!mt-14">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-sm text-muted">{t("common.weAccept")}</p>
          <PaymentLogos className="justify-center" />
        </div>
      </Section>
      <Section><div className="mx-auto max-w-3xl"><SiteFaq /></div></Section>
      <CtaBand />
    </>
  );
}
