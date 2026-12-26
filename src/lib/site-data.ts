// Localized public-site data: structure from content.ts + text from the dictionary.
import { caseStudies, industries, services, stats } from "./content";
import type { T } from "./i18n";

export type LService = ReturnType<typeof getServices>[number];

export function getServices(t: T) {
  return services.map((s) => {
    const k = (f: string) => `svc.${s.slug}.${f}`;
    return {
      slug: s.slug,
      icon: s.icon,
      accent: s.accent,
      stack: s.stack,
      name: t(k("name")),
      short: t(k("short")),
      tagline: t(k("tagline")),
      from: t(k("from")),
      tags: t.list(k("tags")),
      features: t.list(k("features")),
      deliverables: t.list(k("deliverables")),
      packages: [0, 1, 2].map((i) => ({
        name: t(k(`p.${i}.name`)),
        price: t(k(`p.${i}.price`)),
        desc: t(k(`p.${i}.desc`)),
        features: t.list(k(`p.${i}.features`)),
        featured: i === 1,
      })),
    };
  });
}

export const getService = (t: T, slug: string) => getServices(t).find((s) => s.slug === slug);

export function getCases(t: T) {
  return caseStudies.map((c) => ({
    slug: c.slug,
    client: c.client,
    service: c.service,
    color: c.color,
    url: c.url,
    shots: c.shots,
    title: t(`case.${c.slug}.title`),
    metric: t(`case.${c.slug}.metric`),
    metricLabel: t(`case.${c.slug}.label`),
    industry: t(`case.${c.slug}.industry`),
    problem: t(`case.${c.slug}.problem`),
    built: t(`case.${c.slug}.built`),
  }));
}

export const getStats = (t: T) =>
  stats.map((_, i) => ({ value: Number(t(`stat.${i}.value`)) || 0, suffix: t(`stat.${i}.suffix`) === `stat.${i}.suffix` ? "" : t(`stat.${i}.suffix`), label: t(`stat.${i}.label`) }));

export const getIndustries = (t: T) => industries.map((ind, i) => ({ icon: ind.icon, name: t(`ind.${i}.name`), desc: t(`ind.${i}.desc`) }));

export const getPairs = (t: T, prefix: string, a = "t", b = "d") =>
  Array.from({ length: t.count(prefix) }, (_, i) => ({ t: t(`${prefix}.${i}.${a}`), d: t(`${prefix}.${i}.${b}`) }));

export const getFaqs = (t: T, prefix = "faq") => getPairs(t, prefix, "q", "a").map((p) => ({ q: p.t, a: p.d }));

export const getReviews = (t: T) =>
  Array.from({ length: t.count("review") }, (_, i) => {
    const project = t(`review.${i}.project`);
    return { quote: t(`review.${i}.quote`), name: t(`review.${i}.name`), role: t(`review.${i}.role`), project: caseStudies.some((c) => c.slug === project) ? project : null };
  });

/** Keys the browser needs (navbar, estimator, contact form, WhatsApp buttons, service explorer). */
export const CLIENT_PREFIXES = ["settings.", "nav.", "common.", "wa.", "est.", "contact.", "svc.", "digikit.", "proposal.", "samples."];

/** Reviews are only shown once the agency switches them on (Admin → Site content → Contact & settings → show reviews = yes). */
export const reviewsEnabled = (t: T) => /^(yes|true|1|on)$/i.test(t("settings.showReviews").trim());
