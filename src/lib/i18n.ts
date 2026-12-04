// Shared (client + server) i18n helpers.
export type Lang = "en" | "bn";
export const LANGS: Lang[] = ["en", "bn"];
export type Flat = Record<string, string>;

/** Flatten nested text into "a.b.c" keys. Arrays of strings become one value, one item per line. */
export function flatten(obj: unknown, prefix = "", out: Flat = {}): Flat {
  if (typeof obj === "string") {
    out[prefix] = obj;
  } else if (Array.isArray(obj)) {
    if (obj.every((v) => typeof v === "string")) out[prefix] = (obj as string[]).join("\n");
    else obj.forEach((v, i) => flatten(v, prefix ? `${prefix}.${i}` : String(i), out));
  } else if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  }
  return out;
}

export type T = ((key: string, vars?: Record<string, string | number>) => string) & {
  list: (key: string) => string[];
  count: (prefix: string) => number;
  lang: Lang;
};

export function makeT(dict: Flat, lang: Lang): T {
  const fn = ((key: string, vars?: Record<string, string | number>) => {
    let s = dict[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  }) as T;
  fn.list = (key) => (dict[key] ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
  fn.count = (prefix) => {
    let n = 0;
    while (Object.keys(dict).some((k) => k.startsWith(`${prefix}.${n}.`))) n++;
    return n;
  };
  fn.lang = lang;
  return fn;
}

/** Localized internal link: "/pricing" → "/bn/pricing" for Bangla. */
export function lhref(lang: Lang, path: string) {
  if (lang === "en") return path;
  if (path === "/") return "/bn";
  return path.startsWith("/") && !path.startsWith("/bn") ? `/bn${path}` : path;
}

/** The same page in the other language. */
export function switchHref(lang: Lang, pathname: string) {
  if (lang === "bn") return pathname.replace(/^\/bn(?=\/|$)/, "") || "/";
  return lhref("bn", pathname);
}

export function waUrl(number: string, text?: string) {
  const n = number.replace(/\D/g, "");
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
