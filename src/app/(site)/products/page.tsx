import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { DigikitStatus } from "@/components/site/digikit";
import { ServiceVisual } from "@/components/site/mockups";
import { PageHero, Section, SectionHeading } from "@/components/site/sections";
import { JsonLd, breadcrumbLd } from "@/components/site/seo";
import { WhatsAppButton } from "@/components/site/whatsapp";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getPairs } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("products.eyebrow"), description: t("products.desc"), alternates: alternates(lang, "/products") };
}

export default async function ProductsPage() {
  const { t, lang, href } = await getI18n();
  return (
    <>
      <JsonLd data={breadcrumbLd(lang, [{ name: t("nav.home"), path: "/" }, { name: t("products.eyebrow"), path: "/products" }])} />
      <PageHero eyebrow={t("products.eyebrow")} title={<>{t("products.titleA")} <span className="text-gradient">{t("products.titleB")}</span></>} desc={t("products.desc")} />

      <Section className="!mt-4">
        <div className="card grid grid-cols-[minmax(0,1fr)] overflow-hidden lg:grid-cols-2">
          <div className="flex flex-col items-start justify-center p-6 sm:p-10">
            <DigikitStatus />
            <h2 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{t("digikit.name")}</h2>
            <p className="mt-3 text-lg text-muted">{t("digikit.card")}</p>
            <p className="mt-4 text-sm font-medium">{t("digikit.pricing")}</p>
            <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <ButtonLink href={href("/products/digikit")}>{t("digikit.learn")} <ArrowRight className="size-4" /></ButtonLink>
              <WhatsAppButton text={t("wa.digikit")} label={t("digikit.ctaWa")} />
            </div>
          </div>
          <div className="flex items-center border-t border-line bg-ink/[0.03] p-6 sm:p-10 lg:border-l lg:border-t-0" aria-hidden><div className="w-full"><ServiceVisual slug="digikit" /></div></div>
        </div>
      </Section>

      <Section>
        <SectionHeading center={false} title={t("products.whyTitle")} />
        <div className="mt-10 grid gap-8 border-t border-line pt-8 md:grid-cols-3">
          {getPairs(t, "products.why").map((w) => (
            <div key={w.t}><h3 className="text-lg font-semibold">{w.t}</h3><p className="mt-2 text-muted">{w.d}</p></div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="card flex flex-col items-start justify-between gap-6 p-6 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t("products.customTitle")}</h2>
            <p className="mt-3 text-muted">{t("products.customDesc")}</p>
          </div>
          <ButtonLink href={href("/services")} variant="secondary" size="lg">{t("products.customCta")} <ArrowRight className="size-4" /></ButtonLink>
        </div>
      </Section>
    </>
  );
}
