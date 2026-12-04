import type { Metadata } from "next";
import { PageHero, Section } from "@/components/site/sections";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getPairs } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("nav.blog"), description: t("blog.desc"), alternates: alternates(lang, "/blog") };
}

export default async function BlogPage() {
  const { t } = await getI18n();
  return (
    <>
      <PageHero eyebrow={t("blog.eyebrow")} title={<>{t("blog.titleA")} <span className="text-gradient">{t("blog.titleB")}</span></>} desc={t("blog.desc")} />
      <Section className="!mt-4">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {getPairs(t, "blog.posts").map((p, i) => (
            <article key={i} className="card group overflow-hidden">
              <div className="relative h-40 overflow-hidden bg-gradient-to-br from-brand/30 via-transparent to-brand-2/20" style={{ filter: `hue-rotate(${i * 40}deg)` }} aria-hidden>
                <div className="bg-grid absolute inset-0" />
              </div>
              <div className="p-6">
                <p className="text-xs text-muted">{p.d}</p>
                <h2 className="mt-2 font-semibold leading-snug transition group-hover:text-brand">{p.t}</h2>
                <p className="mt-3 text-xs text-muted">{t("blog.soon")}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
