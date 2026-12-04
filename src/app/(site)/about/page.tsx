import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { Counter } from "@/components/site/motion";
import { ServiceVisual } from "@/components/site/mockups";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/site/sections";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getPairs, getStats } from "@/lib/site-data";

// Put a real team / office photo at public/images/team.jpg and it replaces the collage.
const hasTeamPhoto = fs.existsSync(path.join(process.cwd(), "public", "images", "team.jpg"));

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("about.eyebrow"), description: t("about.desc"), alternates: alternates(lang, "/about") };
}

export default async function AboutPage() {
  const { t } = await getI18n();
  return (
    <>
      <PageHero eyebrow={t("about.eyebrow")} title={<>{t("about.titleA")} <span className="text-gradient">{t("about.titleB")}</span></>} desc={t("about.desc")} />
      <Section className="!mt-0">
        {hasTeamPhoto ? (
          <Image src="/images/team.jpg" alt="Bengalot Software Agency team" width={1600} height={900} className="w-full rounded-[2rem] border border-line object-cover" priority />
        ) : (
          <div className="grid grid-cols-2 gap-4 rounded-[2rem] border border-line bg-gradient-to-br from-brand/10 via-transparent to-brand-2/10 p-4 sm:grid-cols-4 sm:p-6" aria-hidden>
            {["saas", "discord-bots", "mobile-apps", "linux-apps"].map((s) => <ServiceVisual key={s} slug={s} />)}
          </div>
        )}
      </Section>
      <Section className="!mt-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {getStats(t).map((s, i) => (
            <div key={i} className="card p-6 text-center">
              <p className="text-4xl font-semibold tracking-tight"><Counter value={s.value} suffix={s.suffix} /></p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <SectionHeading center={false} eyebrow={t("about.storyEyebrow")} title={t("about.storyTitle")} />
          <div className="space-y-5 text-lg leading-relaxed text-muted">{t.list("about.story").map((p) => <p key={p}>{p}</p>)}</div>
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow={t("about.valuesEyebrow")} title={t("about.valuesTitle")} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {getPairs(t, "about.values").map((v, i) => (
            <div key={i} className="card p-6">
              <span className="font-mono text-sm text-brand">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold">{v.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{v.d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow={t("about.teamEyebrow")} title={t("about.teamTitle")} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {getPairs(t, "about.team").map((m, i) => (
            <div key={i} className="card flex items-center gap-4 p-5">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand/70 to-brand-2/60 text-lg font-semibold" style={{ filter: `hue-rotate(${i * 25}deg)` }} aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div><p className="font-medium">{m.t}</p><p className="text-sm text-muted">{m.d}</p></div>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
