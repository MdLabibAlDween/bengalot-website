import type { Flat, Lang } from "@/lib/i18n";
import { lhref } from "@/lib/i18n";

const SITE = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const abs = (p: string) => `${SITE}${p === "/" ? "" : p}`;

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function organizationLd(dict: Flat, lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE}/#organization`,
    name: "Bengalot Software Agency",
    alternateName: "বেঙ্গালট সফটওয়্যার এজেন্সি",
    url: abs(lhref(lang, "/")),
    logo: `${SITE}/icon.svg`,
    image: `${SITE}/opengraph-image`,
    description: dict["meta.description"],
    email: dict["settings.email"],
    telephone: dict["settings.phone"],
    address: { "@type": "PostalAddress", addressLocality: dict["settings.address"], addressCountry: "BD" },
    areaServed: "Worldwide",
    knowsLanguage: ["en", "bn"],
    sameAs: ["settings.facebook", "settings.youtube"].map((k) => (dict[k] ?? "").trim()).filter((u) => /^https?:\/\//.test(u)),
    priceRange: "$$",
    contactPoint: [
      { "@type": "ContactPoint", contactType: "sales", email: dict["settings.email"], telephone: `+${(dict["settings.whatsapp"] ?? "").replace(/\D/g, "")}`, availableLanguage: ["English", "Bengali"] },
      { "@type": "ContactPoint", contactType: "customer support", email: dict["settings.supportEmail"], availableLanguage: ["English", "Bengali"] },
    ],
  };
}

export function serviceLd(opts: { name: string; description: string; path: string; lang: Lang; price?: string }) {
  const n = Number((opts.price ?? "").replace(/[^0-9.]/g, ""));
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: abs(lhref(opts.lang, opts.path)),
    provider: { "@id": `${SITE}/#organization` },
    areaServed: "Worldwide",
    ...(n ? { offers: { "@type": "Offer", priceCurrency: "BDT", price: n, description: "Starting price" } } : {}),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbLd(lang: Lang, crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(lhref(lang, c.path)) })),
  };
}
