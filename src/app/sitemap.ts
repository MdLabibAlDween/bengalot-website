import type { MetadataRoute } from "next";
import { services } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "weekly"],
    ["/products", 0.9, "weekly"],
    ["/products/digikit", 0.9, "weekly"],
    ["/services", 0.9, "monthly"],
    ...services.map((s): [string, number, "monthly"] => [`/services/${s.slug}`, 0.9, "monthly"]),
    ["/pricing", 0.8, "monthly"],
    ["/work", 0.7, "monthly"],
    ["/process", 0.6, "monthly"],
    ["/about", 0.6, "monthly"],
    ["/contact", 0.8, "monthly"],
    ["/careers", 0.4, "monthly"],
    ["/blog", 0.4, "weekly"],
    ["/legal/privacy", 0.2, "yearly"],
    ["/legal/terms", 0.2, "yearly"],
    ["/legal/refund", 0.2, "yearly"],
  ];
  const url = (lang: "en" | "bn", p: string) => `${base}${lang === "bn" ? (p === "/" ? "/bn" : `/bn${p}`) : p === "/" ? "" : p}`;
  const now = new Date();
  return pages.flatMap(([p, priority, changeFrequency]) =>
    (["en", "bn"] as const).map((lang) => ({
      url: url(lang, p) || base,
      lastModified: now,
      changeFrequency,
      priority: lang === "en" ? priority : Math.max(0.1, priority - 0.1),
      alternates: { languages: { en: url("en", p) || base, bn: url("bn", p) } },
    })),
  );
}
