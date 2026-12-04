import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero, Section, SectionHeading } from "@/components/site/sections";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getPairs } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("careers.eyebrow"), description: t("careers.desc"), alternates: alternates(lang, "/careers") };
}

export default async function CareersPage() {
  const { t, href } = await getI18n();
  return (
    <>
      <PageHero eyebrow={t("careers.eyebrow")} title={<>{t("careers.titleA")} <span className="text-gradient">{t("careers.titleB")}</span></>} desc={t("careers.desc")} />
      <Section className="!mt-4">
        <div className="overflow-hidden rounded-2xl border border-line">
          {getPairs(t, "careers.roles").map((r) => (
            <Link key={r.t} href={href(`/contact?message=${encodeURIComponent(t("careers.apply", { role: r.t }))}`)} className="group flex flex-col gap-1 border-b border-line px-6 py-5 transition last:border-0 hover:bg-ink/[0.02] sm:flex-row sm:items-center">
              <span className="font-medium">{r.t}</span>
              <span className="text-sm text-muted sm:ml-auto sm:mr-6">{r.d}</span>
              <ArrowUpRight className="hidden size-4 text-muted transition group-hover:text-ink sm:block" />
            </Link>
          ))}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow={t("careers.perksEyebrow")} title={t("careers.perksTitle")} />
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t.list("careers.perks").map((p) => <div key={p} className="card p-5 text-center">{p}</div>)}
        </div>
      </Section>
    </>
  );
}
