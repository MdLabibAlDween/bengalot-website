import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Info, Package } from "lucide-react";
import { ButtonLink, Icon } from "@/components/ui";
import { Reveal } from "@/components/site/motion";
import { ServiceVisual } from "@/components/site/mockups";
import { WhatsAppButton } from "@/components/site/whatsapp";
import { CaseStudyGrid, CtaBand, Faq, PackageCards, PageHero, ProcessTimeline, Section, SectionHeading } from "@/components/site/sections";
import { JsonLd, breadcrumbLd, faqLd, serviceLd } from "@/components/site/seo";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getFaqs, getService, getServices } from "@/lib/site-data";
import { cx } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { t, lang } = await getI18n();
  const s = getService(t, (await params).slug);
  if (!s) return {};
  return { title: s.name, description: `${s.tagline} ${t("common.from")} ${s.from}.`, alternates: alternates(lang, `/services/${s.slug}`) };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { t, lang, href } = await getI18n();
  const s = getService(t, (await params).slug);
  if (!s) notFound();
  const others = getServices(t).filter((o) => o.slug !== s.slug).slice(0, 6);
  const faqs = getFaqs(t, "svcfaq");

  return (
    <>
      <JsonLd
        data={[
          serviceLd({ name: s.name, description: s.tagline, path: `/services/${s.slug}`, lang, price: s.from }),
          faqLd(faqs),
          breadcrumbLd(lang, [{ name: "Home", path: "/" }, { name: t("nav.services"), path: "/services" }, { name: s.short, path: `/services/${s.slug}` }]),
        ]}
      />
      <PageHero eyebrow={s.short} title={<>{s.name} <span className="text-gradient">{t("svcpage.titleSuffix")}</span></>} desc={s.tagline} visual={<ServiceVisual slug={s.slug} />}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <WhatsAppButton size="lg" text={t("wa.quote", { service: s.short })} />
          <ButtonLink href={href(`/contact?service=${s.slug}`)} size="lg" variant="secondary">{t("common.sendBriefShort")} <ArrowRight className="size-4" /></ButtonLink>
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {s.stack.map((x) => <span key={x} className="rounded-lg border border-line bg-ink/[0.02] px-3 py-1.5 font-mono text-xs text-muted">{x}</span>)}
        </div>
      </PageHero>

      <section className="border-y border-line bg-ink/[0.015]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 md:grid-cols-4 md:divide-x md:divide-line lg:px-8">
          {[[t("svcpage.factStart"), s.from], [t("svcpage.factQuote"), t("svcpage.factQuoteVal")], [t("svcpage.factPay"), t("svcpage.factPayVal")], [t("svcpage.factSupport"), t("svcpage.factSupportVal")]].map(([k, v]) => (
            <div key={k} className="px-2 py-6 md:px-6">
              <p className="text-xs uppercase tracking-wider text-muted">{k}</p>
              <p className="mt-1 font-semibold">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <Section className="!mt-24">
        <SectionHeading eyebrow={t("svcpage.getEyebrow")} title={t("svcpage.getTitle")} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {s.features.map((f, i) => (
            <Reveal key={f} delay={(i % 3) * 0.05}>
              <div className="card group relative h-full overflow-hidden p-6">
                <div className={cx("absolute -right-10 -top-10 size-32 rounded-full bg-gradient-to-br opacity-10 blur-2xl transition group-hover:opacity-25", s.accent)} />
                <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 flex items-start gap-2.5 text-[1.02rem] font-medium"><Check className="mt-1 size-4 shrink-0 text-brand-2" />{f}</h3>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="card mt-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink/5"><Package className="size-5 text-brand" /></span>
          <div className="flex-1">
            <p className="font-semibold">{t("svcpage.deliverables")}</p>
            <div className="mt-2 flex flex-wrap gap-2">{s.deliverables.map((d) => <span key={d} className="rounded-full bg-ink/[0.05] px-3 py-1 text-sm">{d}</span>)}</div>
          </div>
        </div>
      </Section>

      <Section id="packages">
        <SectionHeading eyebrow={t("svcpage.pkgEyebrow")} title={t("svcpage.pkgTitle", { service: s.short })} desc={t("svcpage.pkgDesc")} />
        {s.slug === "maintenance-hosting" && (
          <div className="mx-auto mt-10 flex max-w-3xl gap-4 rounded-2xl border border-brand/30 bg-brand/[0.06] p-5 sm:p-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand"><Info className="size-5" /></span>
            <div>
              <p className="font-semibold">{t("svcpage.hostingNoteTitle")}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{t("svcpage.hostingNote")}</p>
            </div>
          </div>
        )}
        <div className="mt-14"><PackageCards packages={s.packages} service={s.short} /></div>
      </Section>

      <Section>
        <SectionHeading eyebrow={t("svcpage.processEyebrow")} title={t("svcpage.processTitle")} />
        <div className="mt-16"><ProcessTimeline /></div>
      </Section>

      <Section>
        <SectionHeading eyebrow={t("svcpage.casesEyebrow")} title={t("svcpage.casesTitle")} />
        <div className="mt-12"><CaseStudyGrid limit={3} /></div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading center={false} eyebrow={t("home.faqEyebrow")} title={t("svcpage.faqTitle", { service: s.short })} />
            <WhatsAppButton className="mt-8" text={t("wa.quote", { service: s.short })} label={t("common.askWa")} />
          </div>
          <div className="lg:col-span-8"><Faq items={faqs} /></div>
        </div>
      </Section>

      <Section>
        <h2 className="text-2xl font-semibold tracking-tight">{t("svcpage.others")}</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((o) => (
            <Link key={o.slug} href={href(`/services/${o.slug}`)} className="card group flex items-center gap-3 p-4 transition hover:border-ink/15">
              <span className={cx("grid size-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white", o.accent)}><Icon name={o.icon} className="size-4" /></span>
              <div><p className="font-medium">{o.short}</p><p className="text-xs text-muted">{t("common.from")} {o.from}</p></div>
              <ArrowRight className="ml-auto size-4 shrink-0 text-muted transition group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand topic={s.short} />
    </>
  );
}
