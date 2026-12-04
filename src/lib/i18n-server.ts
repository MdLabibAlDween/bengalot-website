import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { en } from "@/i18n/en";
import { bn } from "@/i18n/bn";
import { all } from "./db";
import { flatten, lhref, makeT, waUrl, type Flat, type Lang } from "./i18n";

export const DEFAULTS: Record<Lang, Flat> = { en: flatten(en), bn: flatten(bn) };

/** Current language, set by the proxy for /bn/* URLs. */
export const getLang = cache(async (): Promise<Lang> => ((await headers()).get("x-lang") === "bn" ? "bn" : "en"));

function overrides(): Record<Lang, Flat> {
  const rows = all<{ key: string; lang: Lang; value: string }>("SELECT key, lang, value FROM site_content");
  const o: Record<Lang, Flat> = { en: {}, bn: {} };
  for (const r of rows) if (r.lang === "en" || r.lang === "bn") o[r.lang][r.key] = r.value;
  return o;
}

/** Final text for a language: admin override → language default → English override → English default. */
export const getDict = cache((lang: Lang): Flat => {
  const o = overrides();
  const enMerged = { ...DEFAULTS.en, ...o.en };
  if (lang === "en") return enMerged;
  return { ...enMerged, ...DEFAULTS.bn, ...o.bn };
});

export async function getI18n() {
  const lang = await getLang();
  const dict = getDict(lang);
  const t = makeT(dict, lang);
  return { lang, dict, t, href: (p: string) => lhref(lang, p) };
}

/** Agency contact settings (editable in Admin → Site content). */
export function agencySettings() {
  const d = getDict("en");
  return {
    whatsapp: d["settings.whatsapp"],
    email: d["settings.email"],
    supportEmail: d["settings.supportEmail"] ?? d["settings.email"],
    phone: d["settings.phone"],
    address: d["settings.address"],
    wa: (text?: string) => waUrl(d["settings.whatsapp"], text),
  };
}

/** Metadata helper: canonical + hreflang alternates for a path. */
export function alternates(lang: Lang, path: string) {
  return {
    canonical: lhref(lang, path),
    languages: { en: path, bn: lhref("bn", path), "x-default": path },
  };
}
