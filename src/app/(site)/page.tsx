import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, BadgeCheck, Clock3, FileCheck, KeyRound, LifeBuoy, Star, Video } from "lucide-react";
import { ButtonLink, Container, Icon } from "@/components/ui";
import { Counter, Reveal, Spotlight } from "@/components/site/motion";
import { Section, SectionHeading, SiteFaq, TechMarquee } from "@/components/site/sections";
import { HeroShowcase, ServiceExplorer } from "@/components/site/showcase";
import { WhatsAppMock } from "@/components/site/mockups";
import { CaseClient, CaseVisual } from "@/components/site/case-visual";
import { WaLink, WhatsAppButton, WhatsAppIcon } from "@/components/site/whatsapp";
import { PaymentLogos } from "@/components/site/payment-logos";
import { JsonLd, faqLd } from "@/components/site/seo";
import { alternates, getI18n } from "@/lib/i18n-server";
import { getCases, getFaqs, getIndustries, getPairs, getReviews, getStats } from "@/lib/site-data";
import { cx } from "@/lib/format";
import { DigikitCompare, TwoLines } from "@/components/site/digikit";

const clients = ["Northwind", "Pixel Guild", "Fresh Basket", "OrbitPay", "Lumen", "StyleHub", "Chai Shop", "Nimbus", "Atlas Health", "Kite"];
const whyIcons = [FileCheck, Video, KeyRound, Clock3, LifeBuoy, BadgeCheck];

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: { absolute: t("meta.title") }, description: t("meta.description"), alternates: alternates(lang, "/") };
}

function Avatars() {
  const people = [["SK", "from-violet-500 to-fuchsia-500"], ["RA", "from-sky-500 to-cyan-400"], ["EL", "from-emerald-500 to-teal-400"], ["TB", "from-amber-500 to-orange-500"]];
  return (
    <div className="flex -space-x-2.5" aria-hidden>
      {people.map(([i, g]) => <span key={i} className={`grid size-9 place-items-center rounded-full border-2 border-bg bg-gradient-to-br text-[11px] font-semibold ${g}`}>{i}</span>)}
    </div>
  );
}

const Stars = ({ size = "size-3.5" }: { size?: string }) => (
  <div className="flex gap-0.5 text-amber-400" aria-hidden>{Array.from({ length: 5 }).map((_, k) => <Star key={k} className={`${size} fill-current`} />)}</div>
);

export default async function Home() {
  const { t, href } = await getI18n();
  const reviews = getReviews(t);
  const loop = [...reviews, ...reviews];
  const cases = getCases(t).slice(0, 4);
  const whyItems = getPairs(t, "home.why");

  return (
    <>
      <JsonLd data={faqLd(getFaqs(t))} />

      {/* HERO */}
      <section className="noise relative overflow-hidden">
        <div className="glow pointer-events-none absolute inset-0" />
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <Container className="relative grid grid-cols-[minmax(0,1fr)] items-start gap-12 pb-12 pt-28 lg:min-h-[calc(100svh-6.5rem)] lg:grid-cols-12 lg:content-center lg:gap-10 lg:pb-8 lg:pt-28">
          <div className="fade-up min-w-0 text-center lg:col-span-6 lg:text-left">
            <h1 className="text-[2.35rem] font-semibold leading-[1.08] tracking-[-0.035em] text-balance min-[400px]:text-[2.6rem] sm:text-6xl lg:text-[3.6rem] xl:text-[4.1rem]">
              {t("home.h1a")} <span className="text-gradient">{t("home.h1b")}</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-muted text-pretty sm:text-lg lg:mx-0">{t("home.sub")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <ButtonLink href={href("/contact")} size="lg">{t("home.ctaStart")} <ArrowRight className="size-4" /></ButtonLink>
              <ButtonLink href={href("/products")} size="lg" variant="secondary">{t("home.ctaProducts")}</ButtonLink>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 lg:justify-start">
              <div className="flex items-center gap-3">
                <Avatars />
                <div>
                  <Stars />
                  <p className="text-xs text-muted"><span className="text-ink">{t("settings.rating")}</span> {t("home.ratingText", { count: t("settings.ratingCount") })}</p>
                </div>
              </div>
              <WaLink text={t("wa.default")} className="flex items-center gap-2 text-sm text-muted transition hover:text-ink"><WhatsAppIcon className="size-4 text-[#25D366]" /> {t("home.replies")}</WaLink>
            </div>
          </div>
          <div className="fade-up-delay mx-auto w-full min-w-0 max-w-[600px] lg:col-span-6"><HeroShowcase /></div>
        </Container>

        <div className="relative border-y border-line bg-ink/[0.01] py-7">
          <div className="pause-hover mask-fade-x overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-16">
              {[...clients, ...clients].map((c, i) => (
                <span key={i} className="flex items-center gap-2 whitespace-nowrap text-xl font-semibold tracking-tight text-ink/30" aria-hidden={i >= clients.length}>
                  <span className="size-5 bg-ink/15" style={{ borderRadius: i % 3 === 0 ? 999 : i % 3 === 1 ? 6 : 2 }} />{c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* THE TWO SERVICES */}
      <Section className="!mt-20">
        <SectionHeading center={false} title={t("home.twoTitle")} desc={t("home.twoDesc")} />
        <div className="mt-10"><TwoLines /></div>
      </Section>

      {/* STATS */}
      <Section className="!mt-20">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {getStats(t).map((s, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <div className="card relative h-full overflow-hidden p-6">
                <div className="absolute -right-6 -top-6 size-24 rounded-full bg-brand/10 blur-2xl" />
                <p className="text-4xl font-semibold tracking-tight sm:text-5xl"><Counter value={s.value} suffix={s.suffix} /></p>
                <p className="mt-2 text-sm text-muted">{s.label}</p>
                <svg viewBox="0 0 100 24" className="mt-4 h-6 w-full text-brand-2/70" preserveAspectRatio="none" aria-hidden><path d={["M0 20 L20 16 L40 18 L60 10 L80 8 L100 2", "M0 18 L20 19 L40 12 L60 13 L80 6 L100 4", "M0 22 L20 18 L40 15 L60 14 L80 9 L100 6", "M0 14 L20 12 L40 13 L60 8 L80 6 L100 3"][i % 4]} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* DIGIKIT */}
      <Section id="digikit"><DigikitCompare /></Section>

      {/* SOFTWARE BUILDING */}
      <Section id="services">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading center={false} eyebrow={t("home.servicesEyebrow")} title={<>{t("home.servicesTitleA")} <span className="text-gradient">{t("home.servicesTitleB")}</span></>} desc={t("home.servicesDesc")} />
          <ButtonLink href={href("/services")} variant="secondary">{t("common.allServices")} <ArrowRight className="size-4" /></ButtonLink>
        </div>
        <div className="mt-12"><ServiceExplorer /></div>
      </Section>

      {/* WHATSAPP QUOTE FLOW */}
      <Section>
        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-gradient-to-br from-[#25D366]/10 via-surface to-surface p-6 sm:p-12">
          <div className="absolute -left-20 -top-20 size-80 rounded-full bg-[#25D366]/15 blur-3xl" />
          <div className="relative grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/30 bg-[#25D366]/10 px-3 py-1 text-xs font-medium text-[#25D366]"><WhatsAppIcon className="size-3.5" /> {t("home.waBadge")}</span>
              <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{t("home.waTitle")}</h2>
              <p className="mt-4 max-w-lg text-lg text-muted">{t("home.waDesc")}</p>
              <ol className="mt-8 space-y-5">
                {getPairs(t, "home.waSteps").map((s, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#25D366]/30 bg-[#25D366]/10 font-mono text-sm text-[#25D366]">{i + 1}</span>
                    <div><p className="font-medium">{s.t}</p><p className="text-sm text-muted">{s.d}</p></div>
                  </li>
                ))}
              </ol>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <WhatsAppButton size="lg" text={t("wa.quoteProject")} label={t("home.waCta")} />
                <ButtonLink href={href("/contact")} variant="secondary" size="lg">{t("home.waCta2")}</ButtonLink>
              </div>
            </div>
            <div className="relative flex justify-center py-4" aria-hidden>
              <div className="absolute inset-10 rounded-full bg-[#25D366]/10 blur-3xl" />
              <div className="relative animate-float"><WhatsAppMock /></div>
              <div className="absolute bottom-8 left-0 hidden rounded-2xl border border-line bg-surface/95 p-4 shadow-2xl backdrop-blur sm:block">
                <p className="text-xs text-muted">{t("home.replyLabel")}</p>
                <p className="text-2xl font-semibold">{t("home.replyValue")}</p>
              </div>
              <div className="absolute right-0 top-12 hidden rounded-2xl border border-line bg-surface/95 p-4 shadow-2xl backdrop-blur sm:block">
                <p className="flex items-center gap-1.5 text-xs text-emerald-400"><BadgeCheck className="size-3.5" /> {t("home.accepted")}</p>
                <p className="mt-1 text-sm font-medium">{t("home.proofSent")}</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* CASE STUDIES */}
      <Section>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading center={false} eyebrow={t("home.workEyebrow")} title={t("home.workTitle")} desc={t("home.workDesc")} />
          <ButtonLink href={href("/work")} variant="secondary">{t("common.viewAllWork")} <ArrowRight className="size-4" /></ButtonLink>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {cases.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 2) * 0.08}>
              <Spotlight className="group h-full overflow-hidden">
                <div className={cx("relative overflow-hidden bg-gradient-to-br px-8 pt-8", c.color)} aria-hidden>
                  <div className="bg-grid absolute inset-0 opacity-50" />
                  <div className="relative -mb-10 translate-y-2 transition duration-500 group-hover:-translate-y-1"><CaseVisual service={c.service} shots={c.shots} /></div>
                </div>
                <div className="relative flex items-end justify-between gap-6 border-t border-line bg-surface p-6">
                  <div>
                    <div className="flex flex-wrap gap-1.5 text-xs"><span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-muted">{t(`svc.${c.service}.short`)}</span><span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-muted">{c.industry}</span></div>
                    <h3 className="mt-3 text-lg font-semibold leading-snug">{c.title}</h3>
                    <p className="mt-1 text-sm text-muted"><CaseClient client={c.client} url={c.url} /></p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-gradient text-3xl font-semibold tracking-tight">{c.metric}</p>
                    <p className="text-xs text-muted">{c.metricLabel}</p>
                  </div>
                </div>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* WHY US */}
      <Section>
        <SectionHeading eyebrow={t("home.whyEyebrow")} title={<>{t("home.whyTitleA")} <span className="text-gradient">{t("home.whyTitleB")}</span></>} />
        <div className="mt-14 grid gap-4 md:grid-cols-6">
          <Reveal className="md:col-span-4">
            <div className="card h-full overflow-hidden p-7">
              <p className="text-sm font-medium text-brand">{t("home.portalLabel")}</p>
              <h3 className="mt-2 text-2xl font-semibold">{t("home.portalTitle")}</h3>
              <p className="mt-2 max-w-md text-muted">{t("home.portalDesc")}</p>
              <div className="mt-6 rounded-xl border border-line bg-surface p-4" aria-hidden>
                <div className="flex items-center justify-between gap-3 text-sm"><span className="font-medium">{t("home.portalPlan")}</span><span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400">{t("home.portalActive")}</span></div>
                <div className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
                  {[t("home.portalItem1"), t("home.portalItem2"), t("home.portalItem3")].map((m) => (
                    <div key={m} className="rounded-lg border border-brand-2/30 bg-brand-2/5 p-2.5">✓ {m}</div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={0.05}>
            <div className="card flex h-full flex-col p-7">
              <p className="text-sm font-medium text-brand-2">{t("home.payLabel")}</p>
              <h3 className="mt-2 text-xl font-semibold">{t("home.payTitle")}</h3>
              <p className="mt-2 text-sm text-muted">{t("home.payDesc")}</p>
              <PaymentLogos className="mt-auto pt-6" />
            </div>
          </Reveal>
          {whyItems.map((f, i) => {
            const I = whyIcons[i % whyIcons.length];
            // rows of 3; if the last row is short, its cards stretch so there's no empty gap
            const rest = whyItems.length % 3;
            const span = rest && i >= whyItems.length - rest ? (rest === 2 ? "md:col-span-3" : "md:col-span-6") : "md:col-span-2";
            return (
              <Reveal key={i} className={span} delay={(i % 3) * 0.05}>
                <div className="card h-full p-6">
                  <span className="grid size-10 place-items-center rounded-xl border border-line bg-ink/[0.03]"><I className="size-5 text-brand" /></span>
                  <h3 className="mt-4 font-semibold">{f.t}</h3>
                  <p className="mt-1 text-sm text-muted">{f.d}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* INDUSTRIES */}
      <Section>
        <SectionHeading eyebrow={t("home.indEyebrow")} title={t("home.indTitle")} desc={t("home.indDesc")} />
        <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {getIndustries(t).map((ind, i) => (
            <Reveal key={i} delay={(i % 4) * 0.04}>
              <div className="group card flex h-full items-start gap-4 p-5 transition hover:border-ink/15">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand/25 to-brand-2/15 text-ink transition group-hover:from-brand/40"><Icon name={ind.icon} className="size-5" /></span>
                <div><h3 className="font-medium">{ind.name}</h3><p className="mt-0.5 text-sm text-muted">{ind.desc}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* REVIEWS */}
      <section className="mt-28 sm:mt-36">
        <Container><SectionHeading eyebrow={t("home.reviewsEyebrow")} title={t("home.reviewsTitle")} /></Container>
        <div className="pause-hover mask-fade-x mt-12 space-y-4 overflow-hidden">
          {[loop, [...loop].reverse()].map((row, k) => (
            <div key={k} className={cx("flex w-max gap-4", k ? "animate-marquee-rev" : "animate-marquee")}>
              {row.map((r, i) => (
                <figure key={i} className="card w-[340px] shrink-0 p-6" aria-hidden={k === 1 || i >= reviews.length}>
                  <div className="flex items-center justify-between"><Stars /><span className="text-xs text-muted">{t("common.clientReview")}</span></div>
                  <blockquote className="mt-3 text-[0.95rem] leading-relaxed">&ldquo;{r.quote}&rdquo;</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-2 text-xs font-semibold">{r.name.split(" ").map((n) => n[0]).join("")}</span>
                    <span><span className="block text-sm font-medium">{r.name}</span><span className="block text-xs text-muted">{r.role}</span></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* TECH */}
      <Section>
        <SectionHeading eyebrow={t("home.techEyebrow")} title={t("home.techTitle")} />
        <div className="mt-10"><TechMarquee /></div>
      </Section>

      {/* FAQ */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading center={false} eyebrow={t("home.faqEyebrow")} title={t("home.faqTitle")} desc={t("home.faqDesc")} />
            <WhatsAppButton className="mt-8" text={t("wa.question")} label={t("common.askWa")} />
          </div>
          <div className="lg:col-span-8"><SiteFaq /></div>
        </div>
      </Section>

      {/* FINAL CTA */}
      <Container className="mt-28">
        <Reveal>
          <div className="noise relative overflow-hidden rounded-[2rem] border border-line">
            <div className="deco absolute inset-0 bg-[radial-gradient(900px_400px_at_20%_0%,rgba(124,108,255,0.16),transparent_70%)]" />
            <div className="bg-grid absolute inset-0" />
            <div className="relative grid items-center gap-10 p-8 sm:p-14 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{t("home.finalTitleA")} <span className="text-gradient">{t("home.finalTitleB")}</span></h2>
                <p className="mt-4 max-w-xl text-lg text-muted">{t("home.finalDesc")}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <WhatsAppButton size="lg" text={t("wa.quoteProject")} />
                  <ButtonLink href={href("/pricing")} size="lg" variant="secondary">{t("common.estimate")}</ButtonLink>
                </div>
              </div>
              <div className="hidden lg:col-span-2 lg:block" aria-hidden>
                <div className="space-y-3">
                  {t.list("home.finalQuotes").map((q, i) => (
                    <div key={q} className={cx("flex items-center gap-3 rounded-2xl border border-line bg-surface/90 p-4 shadow-xl backdrop-blur", i === 1 && "ml-8")}>
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#25D366]/15 text-[#25D366]"><WhatsAppIcon className="size-4" /></span>
                      <div><p className="text-xs text-muted">{t("home.quoteSent")}</p><p className="text-sm font-medium">{q}</p></div>
                      <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
