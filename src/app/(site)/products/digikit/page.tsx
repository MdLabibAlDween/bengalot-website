import type { Metadata } from "next";
import { ArrowRight, BarChart3, ClipboardList, FileText, MessageSquare, Plane, Printer, ScrollText, Store, UserRound, Wallet } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { CompareRows, DigikitStatus } from "@/components/site/digikit";
import { ServiceVisual } from "@/components/site/mockups";
import { Faq, PageHero, Section, SectionHeading } from "@/components/site/sections";
import { JsonLd, breadcrumbLd, faqLd } from "@/components/site/seo";
import { WhatsAppButton } from "@/components/site/whatsapp";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getFaqs, getPairs } from "@/lib/site-data";

// Marketing page only. The Digikit app is a separate project; its sign-up and monthly billing get linked here once it exists.
const whoIcons = [Store, Printer, Plane, ScrollText];
const featIcons = [UserRound, FileText, ClipboardList, Wallet, MessageSquare, BarChart3];

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("digikit.name"), description: t("digikit.desc"), alternates: alternates(lang, "/products/digikit") };
}

export default async function DigikitPage() {
  const { t, lang, href } = await getI18n();
  const faqs = getFaqs(t, "digikit.faq");
  return (
    <>
      <JsonLd data={[faqLd(faqs), breadcrumbLd(lang, [{ name: t("nav.home"), path: "/" }, { name: t("products.eyebrow"), path: "/products" }, { name: t("digikit.name"), path: "/products/digikit" }])]} />
      <PageHero
        eyebrow={t("digikit.name")}
        title={<>{t("digikit.titleA")} <span className="text-gradient">{t("digikit.titleB")}</span></>}
        desc={t("digikit.desc")}
        visual={<><ServiceVisual slug="digikit" /><p className="mt-3 text-center text-xs text-muted">{t("digikit.previewNote")}</p></>}
      >
        <div className="mt-6 flex flex-wrap items-center gap-3"><DigikitStatus /><span className="text-sm text-muted">{t("digikit.pricing")}</span></div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <WhatsAppButton size="lg" text={t("wa.digikit")} label={t("digikit.ctaWa")} />
          <ButtonLink href={href("/contact?service=digikit")} size="lg" variant="secondary">{t("digikit.ctaForm")} <ArrowRight className="size-4" /></ButtonLink>
        </div>
      </PageHero>

      <Section className="!mt-16">
        <SectionHeading center={false} title={t("digikit.whoTitle")} />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {getPairs(t, "digikit.who").map((w, i) => {
            const I = whoIcons[i % whoIcons.length];
            return (
              <div key={w.t} className="card p-6">
                <I className="size-6 text-brand" aria-hidden />
                <h3 className="mt-4 font-semibold">{w.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{w.d}</p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section>
        <SectionHeading center={false} title={t("digikit.beforeTitle")} />
        <div className="mt-10"><CompareRows /></div>
      </Section>

      <Section>
        <SectionHeading center={false} title={t("digikit.featTitle")} desc={t("digikit.featNote")} />
        <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-3">
          {getPairs(t, "digikit.feat").map((f, i) => {
            const I = featIcons[i % featIcons.length];
            return (
              <div key={f.t} className="flex gap-4">
                <I className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                <div><h3 className="font-semibold">{f.t}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{f.d}</p></div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section>
        <div className="card p-6 sm:p-10">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("digikit.stepsTitle")}</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {getPairs(t, "digikit.steps").map((s, i) => (
              <li key={s.t}>
                <span className="grid size-9 place-items-center rounded-full bg-brand/15 text-sm font-semibold text-brand">{(i + 1).toLocaleString(lang === "bn" ? "bn-BD" : "en")}</span>
                <h3 className="mt-4 font-semibold">{s.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
          <WhatsAppButton className="mt-9" size="lg" text={t("wa.digikit")} label={t("digikit.ctaWa")} />
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHeading center={false} title={t("digikit.faqTitle")} /></div>
          <div className="lg:col-span-8"><Faq items={faqs} /></div>
        </div>
      </Section>
    </>
  );
}
