import type { Metadata } from "next";
import { CtaBand, PageHero, Section, ServicesBento } from "@/components/site/sections";
import { JsonLd, breadcrumbLd } from "@/components/site/seo";
import { alternates, getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("services.eyebrow"), description: t("services.desc"), alternates: alternates(lang, "/services") };
}

export default async function ServicesPage() {
  const { t, lang } = await getI18n();
  return (
    <>
      <JsonLd data={breadcrumbLd(lang, [{ name: "Home", path: "/" }, { name: t("services.eyebrow"), path: "/services" }])} />
      <PageHero eyebrow={t("services.eyebrow")} title={<>{t("services.titleA")} <span className="text-gradient">{t("services.titleB")}</span></>} desc={t("services.desc")} />
      <Section className="!mt-4"><ServicesBento /></Section>
      <CtaBand />
    </>
  );
}
