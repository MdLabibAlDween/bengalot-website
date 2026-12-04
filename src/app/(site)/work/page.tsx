import type { Metadata } from "next";
import { CaseStudyGrid, CtaBand, PageHero, Section, SectionHeading, Testimonials } from "@/components/site/sections";
import { alternates, getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("work.eyebrow"), description: t("work.desc"), alternates: alternates(lang, "/work") };
}

export default async function WorkPage() {
  const { t } = await getI18n();
  return (
    <>
      <PageHero eyebrow={t("work.eyebrow")} title={<>{t("work.titleA")} <span className="text-gradient">{t("work.titleB")}</span></>} desc={t("work.desc")} />
      <Section className="!mt-4"><CaseStudyGrid /></Section>
      <Section>
        <SectionHeading eyebrow={t("work.reviewsEyebrow")} title={t("work.reviewsTitle")} />
        <div className="mt-12"><Testimonials /></div>
      </Section>
      <CtaBand />
    </>
  );
}
