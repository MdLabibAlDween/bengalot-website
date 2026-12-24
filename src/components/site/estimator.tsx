"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cx } from "@/lib/format";
import { WhatsAppIcon } from "./whatsapp";
import { useI18n } from "./i18n-provider";

// Services offered in the estimator. Their base price is the editable "starting price"
// (Admin → Site content → Prices), so changing a price there updates this calculator too.
const SERVICES = ["websites", "ecommerce", "mobile-apps", "saas", "linux-apps", "desktop-apps", "discord-bots", "telegram-bots", "ai-automation"];
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
/** "৳15,000" / "৳১৫,০০০" → 15000 (0 if the text has no number, e.g. "Custom") */
const parsePrice = (v: string) => Number(v.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d))).replace(/[^\d]/g, "")) || 0;
const FALLBACK = [15000, 20000, 26000];
// Estimates never go above this, unless a plan price set in the admin panel is higher.
const MAX_PRICE = 30000;
const addonPct = [0.2, 0.25, 0.15, 0.12, 0.1, 0.15];
const speedMult = [1, 1.3];


export function Estimator() {
  const { t, href, wa, lang } = useI18n();
  const fmt = (n: number) => "৳" + (Math.round(n / 500) * 500).toLocaleString(lang === "bn" ? "bn-BD" : "en-IN");
  const sizes = t.list("est.sizes");
  const addons = t.list("est.addons");
  const speeds = t.list("est.speeds");
  const [svc, setSvc] = useState("saas");
  const [size, setSize] = useState(1);
  const [speed, setSpeed] = useState(0);
  const [picked, setPicked] = useState<number[]>([0]);

  const est = useMemo(() => {
    // Small / Medium / Large = the service's three plan prices (Admin → Site content → Prices)
    const base = parsePrice(t(`svc.${svc}.p.${size}.price`)) || FALLBACK[size];
    const add = 1 + picked.reduce((s, i) => s + addonPct[i], 0);
    return { min: base, max: Math.max(base, Math.min(MAX_PRICE, base * add * speedMult[speed])) };
  }, [svc, size, speed, picked, t]);

  const chip = (active: boolean) => cx("rounded-xl border px-4 py-2.5 text-sm transition text-left", active ? "border-brand bg-brand/10 text-ink" : "border-line text-muted hover:border-ink/20 hover:text-ink");
  const svcName = (k: string) => t(`svc.${k}.short`);

  const waText = t("est.waMsg", {
    project: svcName(svc),
    size: sizes[size],
    features: picked.map((i) => addons[i]).join(", ") || t("est.none"),
    speed: speeds[speed],
    min: fmt(est.min),
    max: fmt(est.max),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="card space-y-8 p-6 sm:p-8 lg:col-span-8">
        <div>
          <p className="label">{t("est.q1")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SERVICES.map((k) => <button key={k} onClick={() => setSvc(k)} className={chip(svc === k)}>{svcName(k)}</button>)}
          </div>
        </div>
        <div>
          <p className="label">{t("est.q2")}</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {sizes.map((s, i) => <button key={s} onClick={() => setSize(i)} className={chip(size === i)}>{s}</button>)}
          </div>
        </div>
        <div>
          <p className="label">{t("est.q3")}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {addons.map((a, i) => {
              const on = picked.includes(i);
              return (
                <button key={a} onClick={() => setPicked((p) => (on ? p.filter((x) => x !== i) : [...p, i]))} className={cx(chip(on), "flex items-center gap-2.5")}>
                  <span className={cx("grid size-5 shrink-0 place-items-center rounded-md border", on ? "border-brand bg-brand text-white" : "border-line")}>{on && <Check className="size-3.5" />}</span>
                  {a}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <p className="label">{t("est.q4")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {speeds.map((s, i) => <button key={s} onClick={() => setSpeed(i)} className={chip(speed === i)}>{s}</button>)}
          </div>
        </div>
      </div>
      {/* sticky on the column (PC only): putting sticky/top on the .card itself let the card's own
          position win, so `top-24` pushed the card 96px down over the next section */}
      <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
        <div className="card overflow-hidden p-6 sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(400px_circle_at_50%_0%,rgba(124,108,255,0.25),transparent_70%)]" />
          <div className="relative">
            <p className="text-sm text-muted">{t("est.result")}</p>
            <p className="mt-2 text-4xl font-semibold tracking-tight">{fmt(est.min)}</p>
            {est.max > est.min && <p className="text-muted">{t("est.to")} {fmt(est.max)}</p>}
            <p className="mt-6 text-xs leading-relaxed text-muted">{t("est.note")}</p>
            <a href={wa(waText)} target="_blank" rel="noreferrer" className="mt-6 flex h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] px-3 text-center text-sm font-medium text-[#04210f] transition hover:bg-[#2ee072]">
              <WhatsAppIcon className="size-5 shrink-0" /> {t("est.waCta")}
            </a>
            <Link
              href={href(`/contact?service=${svc}&budget=${encodeURIComponent(`${fmt(est.min)} – ${fmt(est.max)}`)}`)}
              className="mt-2 flex h-11 items-center justify-center gap-2 rounded-full border border-line text-sm font-medium transition hover:bg-ink/5"
            >
              {t("est.briefCta")} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
