import type { Metadata } from "next";
import { CalendarCheck, FileSignature, LayoutDashboard, MessagesSquare, ShieldCheck, Video } from "lucide-react";
import { CtaBand, PageHero, ProcessTimeline, Section, SectionHeading } from "@/components/site/sections";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getPairs } from "@/lib/site-data";

const icons = [FileSignature, CalendarCheck, LayoutDashboard, MessagesSquare, Video, ShieldCheck];

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("processPage.eyebrow"), description: t("processPage.desc"), alternates: alternates(lang, "/process") };
}

export default async function ProcessPage() {
  const { t } = await getI18n();
  return (
    <>
      <PageHero eyebrow={t("processPage.eyebrow")} title={<>{t("processPage.titleA")} <span className="text-gradient">{t("processPage.titleB")}</span></>} desc={t("processPage.desc")} />
      <Section className="!mt-4"><ProcessTimeline /></Section>
      <Section>
        <SectionHeading eyebrow={t("processPage.promisesEyebrow")} title={t("processPage.promisesTitle")} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {getPairs(t, "processPage.promises").map((p, i) => {
            const I = icons[i % icons.length];
            return (
              <div key={i} className="card p-6">
                <I className="size-5 text-brand" />
                <h3 className="mt-4 font-semibold">{p.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.d}</p>
              </div>
            );
          })}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow={t("processPage.modelsEyebrow")} title={t("processPage.modelsTitle")} />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {getPairs(t, "processPage.models").map((m, i) => (
            <div key={i} className="card p-7">
              <h3 className="text-lg font-semibold">{m.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{m.d}</p>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
