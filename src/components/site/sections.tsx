import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Star } from "lucide-react";
import { ButtonLink, Container, Icon, SectionHeading } from "@/components/ui";
import { Reveal, Spotlight } from "@/components/site/motion";
import { ServiceVisual } from "@/components/site/mockups";
import { CaseClient, CaseVisual } from "@/components/site/case-visual";
import { WhatsAppButton, WhatsAppIcon, WaLink } from "@/components/site/whatsapp";
import { techStack } from "@/lib/content";
import { SwipeRow } from "@/components/site/swipe-row";
import { getI18n } from "@/lib/i18n-server";
import { getCases, getFaqs, getPairs, getReviews, getServices } from "@/lib/site-data";
import { cx } from "@/lib/format";

export function PageHero({ title, desc, children, visual }: { eyebrow: string; title: React.ReactNode; desc: string; children?: React.ReactNode; visual?: React.ReactNode }) {
  return (
    <section className="noise relative overflow-hidden pb-12 pt-28 sm:pb-16 sm:pt-40">
      <div className="glow pointer-events-none absolute inset-0" />
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <Container className={cx("relative", visual ? "grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-2" : "text-center")}>
        <div className="fade-up">
          <h1 className={cx("max-w-4xl text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-balance min-[400px]:text-4xl sm:text-6xl", !visual && "mx-auto")}>{title}</h1>
          <p className={cx("mt-5 max-w-2xl text-lg text-muted text-pretty", !visual && "mx-auto")}>{desc}</p>
          {children}
        </div>
        {visual && (
          <div className="fade-up-delay relative">
            <div className="absolute -inset-6 rounded-[3rem] bg-[radial-gradient(closest-side,rgba(124,108,255,0.3),transparent)] blur-2xl" />
            <div className="relative">{visual}</div>
          </div>
        )}
      </Container>
    </section>
  );
}

/** Service cards with a product visual on top. */
export async function ServicesBento() {
  const { t, href } = await getI18n();
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {getServices(t).map((s, i) => (
        <Reveal key={s.slug} delay={(i % 3) * 0.05}>
          <Link href={href(`/services/${s.slug}`)} className="block h-full" data-cursor={t("common.explore")}>
            <Spotlight className="group flex h-full flex-col overflow-hidden transition-colors hover:border-ink/15">
              <div className="relative h-56 overflow-hidden" aria-hidden>
                <div className={cx("absolute inset-0 bg-gradient-to-br opacity-25", s.accent)} />
                <div className="bg-grid absolute inset-0 opacity-60" />
                <div className="absolute inset-x-6 top-6 transition duration-500 group-hover:-translate-y-2 group-hover:scale-[1.02]"><ServiceVisual slug={s.slug} /></div>
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-3">
                  <span className={cx("grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white", s.accent)}><Icon name={s.icon} className="size-4" /></span>
                  <h3 className="text-lg font-semibold">{s.short}</h3>
                  <ArrowUpRight className="ml-auto size-5 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">{s.tagline}</p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-5">
                  {s.tags.map((x) => <span key={x} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{x}</span>)}
                  <span className="ml-auto text-xs text-muted">{t("common.from")} <span className="font-medium text-ink">{s.from}</span></span>
                </div>
              </div>
            </Spotlight>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export async function ProcessTimeline() {
  const { t } = await getI18n();
  const steps = getPairs(t, "process");
  return (
    <div className="relative grid gap-4 md:grid-cols-3 lg:grid-cols-6">
      <div className="pointer-events-none absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent lg:block" />
      {steps.map((p, i) => (
        <Reveal key={i} delay={i * 0.07}>
          <div className="card relative h-full p-5 lg:border-0 lg:bg-none lg:p-0">
            <span className={cx("relative z-10 grid size-12 place-items-center rounded-full border bg-surface font-mono text-sm shadow-[0_0_0_6px_var(--bg)]", i === 0 ? "border-[#25D366]/40 text-[#25D366]" : "border-line text-brand")}>
              {i === 0 ? <WhatsAppIcon className="size-5" /> : String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-4 font-semibold">{p.t}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.d}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export async function CaseStudyGrid({ limit }: { limit?: number }) {
  const { t } = await getI18n();
  const all = getCases(t);
  const items = limit ? all.slice(0, limit) : all;
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((c, i) => (
        <Reveal key={c.slug} delay={(i % 3) * 0.06}>
          <Spotlight className="group h-full overflow-hidden">
            <div data-cursor={c.metric} className={cx("relative h-60 overflow-hidden bg-gradient-to-br", c.color)}>
              <div className="bg-grid absolute inset-0 opacity-60" />
              <div className="absolute inset-x-6 top-7 transition duration-500 group-hover:-translate-y-2" aria-hidden><CaseVisual service={c.service} shots={c.shots} /></div>
              <div className="absolute bottom-4 left-4 rounded-xl border border-ink/10 bg-surface/90 px-3 py-2 backdrop-blur">
                <p className="text-gradient text-2xl font-semibold leading-none tracking-tight">{c.metric}</p>
                <p className="mt-1 text-[11px] text-muted">{c.metricLabel}</p>
              </div>
            </div>
            <div className="border-t border-line p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <span><CaseClient client={c.client} url={c.url} /></span><span>·</span><span>{t(`svc.${c.service}.short`)}</span><span>·</span><span>{c.industry}</span>
              </div>
              <h3 className="mt-2 font-semibold leading-snug">{c.title}</h3>
            </div>
          </Spotlight>
        </Reveal>
      ))}
    </div>
  );
}

export function TechMarquee() {
  const half = Math.ceil(techStack.length / 2);
  const rows = [techStack.slice(0, half), techStack.slice(half)];
  return (
    <div className="pause-hover mask-fade-x space-y-3 overflow-hidden" aria-label={techStack.join(", ")}>
      {rows.map((r, k) => (
        <div key={k} className={cx("flex w-max gap-3", k ? "animate-marquee-rev" : "animate-marquee")} aria-hidden>
          {[...r, ...r, ...r].map((x, i) => <span key={i} className="whitespace-nowrap rounded-xl border border-line bg-ink/[0.02] px-5 py-3 font-mono text-sm text-muted">{x}</span>)}
        </div>
      ))}
    </div>
  );
}

export async function Testimonials() {
  const { t } = await getI18n();
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {getReviews(t).map((r, i) => (
        <Reveal key={i} delay={(i % 2) * 0.08}>
          <figure className="card h-full p-7">
            <div className="flex gap-0.5 text-amber-400">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="size-4 fill-current" />)}</div>
            <blockquote className="mt-4 text-lg leading-relaxed text-pretty">&ldquo;{r.quote}&rdquo;</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-2 text-sm font-semibold">{r.name.split(" ").map((n) => n[0]).join("")}</span>
              <span><span className="block text-sm font-medium">{r.name}</span><span className="block text-xs text-muted">{r.role}</span></span>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  );
}



export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((f) => (
        <details key={f.q} className="group card p-6 transition open:border-ink/15 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
            {f.q}
            <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line text-muted transition group-open:rotate-45 group-open:border-brand group-open:text-brand">+</span>
          </summary>
          <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export async function SiteFaq({ prefix = "faq" }: { prefix?: string }) {
  const { t } = await getI18n();
  return <Faq items={getFaqs(t, prefix)} />;
}

export async function CtaBand({ topic }: { topic?: string }) {
  const { t, href } = await getI18n();
  return (
    <Container className="mt-28">
      <Reveal>
        <div className="noise relative overflow-hidden rounded-[2rem] border border-line px-6 py-16 text-center sm:px-16 sm:py-20">
          <div className="deco absolute inset-0 bg-[radial-gradient(900px_400px_at_50%_0%,rgba(124,108,255,0.16),transparent_70%)]" />
          <div className="bg-grid absolute inset-0" />
          <div className="relative">
            <h2 className="mx-auto max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{t("cta.titleA")} <span className="text-gradient">{t("cta.titleB")}</span></h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{t("cta.desc")}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <WhatsAppButton size="lg" text={topic ? t("wa.quote", { service: topic }) : t("wa.quoteProject")} />
              <ButtonLink href={href("/contact")} size="lg" variant="secondary">{t("common.sendBrief")} <ArrowRight className="size-4" /></ButtonLink>
            </div>
          </div>
        </div>
      </Reveal>
    </Container>
  );
}

export async function PackageCards({ packages, service }: { packages: { name: string; price: string; desc: string; features: string[]; featured?: boolean }[]; service: string }) {
  const { t } = await getI18n();
  return (
    <>
      <SwipeRow initial={Math.max(0, packages.findIndex((p) => p.featured))} label={t("svcpage.pkgEyebrow")}>
        {packages.map((p) => (
          <div key={p.name} className={cx("card relative flex h-full flex-col overflow-hidden p-7", p.featured && "border-brand/50 shadow-[0_0_0_1px_rgba(124,108,255,0.4),0_20px_60px_-20px_rgba(124,108,255,0.5)]")}>
            {p.featured && <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent" />}
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold">{p.name}</h3>
              {p.featured && <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-xs font-medium text-brand">{t("common.mostPopular")}</span>}
            </div>
            <p className="mt-1 text-sm text-muted">{p.desc}</p>
            <p className="mt-6 text-xs uppercase tracking-wider text-muted">{t("common.startingAt")}</p>
            <p className="text-4xl font-semibold tracking-tight">{p.price}</p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {p.features.map((f) => <li key={f} className="flex items-center gap-2.5"><Check className="size-4 shrink-0 text-brand-2" /> {f}</li>)}
            </ul>
            <WaLink
              text={t("wa.package", { pkg: p.name, service })}
              className={cx("mt-8 flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition", p.featured ? "bg-[#25D366] text-[#04210f] hover:bg-[#2ee072]" : "border border-line hover:border-[#25D366]/50 hover:text-[#25D366]")}
            >
              <WhatsAppIcon className="size-4" /> {t("common.exactQuote")}
            </WaLink>
          </div>
        ))}
      </SwipeRow>
      <p className="mx-auto mt-8 max-w-3xl rounded-2xl border border-line bg-ink/[0.03] px-5 py-4 text-center text-sm leading-relaxed text-muted">{t("common.pricesNote")}</p>
    </>
  );
}

export function Section({ id, children, className }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cx("mt-20 sm:mt-28 lg:mt-36", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export { SectionHeading };
