import Link from "next/link";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/app/shell";
import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";
import { DEFAULTS } from "@/lib/i18n-server";
import { services } from "@/lib/content";
import { cx } from "@/lib/format";
import { ContentForm, type Field } from "./content-form";

export const metadata = { title: "Site content" };

/** Sidebar groups: [id, label, key prefixes, page to preview] */
const GROUPS: [string, string, string[], string][] = [
  ["settings", "Contact & settings", ["settings."], "/contact"],
  [
    "prices",
    "Prices (all services)",
    services.flatMap((s) => [`svc.${s.slug}.from`, ...[0, 1, 2].map((i) => `svc.${s.slug}.p.${i}.price`)]),
    "/pricing",
  ],
  ["meta", "SEO (title & description)", ["meta."], "/"],
  ["nav", "Menu, footer & buttons", ["nav.", "footer.", "common.", "cta."], "/"],
  ["wa", "WhatsApp messages & ad link", ["wa.", "chat."], "/chat"],
  ["home", "Homepage", ["home.", "stat."], "/"],
  ["products", "SaaS products & Digikit", ["digikit.", "products."], "/products/digikit"],
  ["faq", "FAQs", ["faq.", "svcfaq."], "/#faq"],
  ["reviews", "Reviews & case studies", ["review.", "case."], "/work"],
  ["industries", "Industries & process", ["ind.", "process."], "/process"],
  ...services.map((s): [string, string, string[], string] => [`svc.${s.slug}`, `Service · ${s.short}`, [`svc.${s.slug}.`], `/services/${s.slug}`]),
  ["svcpage", "Service page labels", ["svcpage."], "/services/websites"],
  ["pages", "Services, Work & Process pages", ["services.", "work.", "processPage."], "/process"],
  ["pricing", "Pricing & estimator", ["pricing.", "est."], "/pricing"],
  ["about", "About & careers", ["about.", "careers."], "/about"],
  ["blog", "Blog", ["blog."], "/blog"],
  ["contact", "Contact page & form", ["contact."], "/contact"],
  ["legal", "Legal pages", ["legal."], "/legal/privacy"],
];

const humanize = (key: string) =>
  key
    .split(".")
    .slice(1)
    .map((p) => (/^\d+$/.test(p) ? `#${Number(p) + 1}` : p.replace(/([A-Z])/g, " $1").toLowerCase()))
    .join(" › ");

/** Friendly labels for price fields, e.g. "Websites — package 2 (Business)". */
function priceLabel(key: string) {
  const m = key.match(/^svc\.([\w-]+)\.(from|p\.(\d)\.price)$/);
  if (!m) return null;
  const sv = services.find((s) => s.slug === m[1]);
  if (!sv) return null;
  if (m[2] === "from") return `${sv.short} — starting price (shown on cards & used by the estimator)`;
  const i = Number(m[3]);
  return `${sv.short} — package ${i + 1} (${sv.packages[i]?.name ?? ""})`;
}

export default async function ContentPage({ searchParams }: PageProps<"/admin/content">) {
  await requireStaff(["admin", "staff"]);
  const sp = await searchParams;
  const q = String(sp.q ?? "").trim().toLowerCase();
  const groupId = String(sp.g ?? "settings");
  const group = GROUPS.find((g) => g[0] === groupId) ?? GROUPS[0];

  const rows = all<{ key: string; lang: "en" | "bn"; value: string }>("SELECT key, lang, value FROM site_content");
  const ov = { en: new Map<string, string>(), bn: new Map<string, string>() };
  rows.forEach((r) => ov[r.lang]?.set(r.key, r.value));
  const editedCount = (prefixes: string[]) => rows.filter((r) => prefixes.some((p) => r.key.startsWith(p))).length;

  const keys = Object.keys(DEFAULTS.en).filter((k) =>
    q
      ? k.toLowerCase().includes(q) ||
        (ov.en.get(k) ?? DEFAULTS.en[k]).toLowerCase().includes(q) ||
        (ov.bn.get(k) ?? DEFAULTS.bn[k] ?? "").toLowerCase().includes(q)
      : group[2].some((p) => k.startsWith(p)),
  );

  const fields: Field[] = keys.slice(0, 200).map((k) => {
    const isSetting = k.startsWith("settings.");
    const g = GROUPS.find((x) => x[2].some((p) => k.startsWith(p)));
    return {
      key: k,
      label: priceLabel(k) ?? (humanize(k) || k),
      en: ov.en.get(k) ?? DEFAULTS.en[k],
      bn: ov.bn.get(k) ?? DEFAULTS.bn[k] ?? "",
      enEdited: ov.en.has(k),
      bnEdited: ov.bn.has(k),
      multi: DEFAULTS.en[k].includes("\n"),
      single: isSetting,
      preview: g?.[3],
    };
  });

  return (
    <>
      <PageHeader
        title="Site content"
        desc="Edit every text on the public website in English and Bangla. Changes go live as soon as you save. Leave a Bangla box empty to show the English text."
      />
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-3">
          <form className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input name="q" defaultValue={q} placeholder="Search all text…" className="input !pl-9" />
          </form>
          <nav className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {GROUPS.map(([id, label, prefixes]) => {
              const n = editedCount(prefixes);
              return (
                <Link
                  key={id}
                  href={`/admin/content?g=${encodeURIComponent(id)}`}
                  className={cx("flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition", !q && id === group[0] ? "bg-ink/[0.07] text-ink" : "text-muted hover:bg-ink/[0.04] hover:text-ink")}
                >
                  <span className="whitespace-nowrap">{label}</span>
                  {n > 0 && <span className="ml-auto rounded-full bg-brand/20 px-1.5 text-[11px] text-brand">{n}</span>}
                </Link>
              );
            })}
          </nav>
        </aside>
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{q ? `Search: “${q}” (${fields.length})` : group[1]}</h2>
            {q && <Link href="/admin/content" className="text-sm text-muted hover:text-ink">Clear search</Link>}
          </div>
          {!q && group[0] === "prices" && (
            <p className="mb-4 rounded-xl border border-line bg-ink/[0.03] p-4 text-sm leading-relaxed text-muted">
              Write prices exactly as visitors should see them, e.g. <code className="text-ink">৳15,000</code> or <code className="text-ink">৳15,000+</code>. Change both columns: the English box is for the English site, the Bangla box for /bn (Bangla digits, e.g. <code className="text-ink">৳১৫,০০০</code>).
              The <b className="text-ink">starting price</b> also drives the price calculator on /pricing. These are &ldquo;starting from&rdquo; prices — each client&rsquo;s real price is the quote you set on their project.
            </p>
          )}
          {fields.length === 0 ? <p className="rounded-2xl border border-line p-10 text-center text-sm text-muted">Nothing found.</p> : <ContentForm key={`${group[0]}-${q}`} group={q ? `search:${q}` : group[0]} fields={fields} />}
        </div>
      </div>
    </>
  );
}
