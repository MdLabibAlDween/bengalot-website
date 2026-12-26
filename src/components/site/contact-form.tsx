"use client";

import { useActionState, useState } from "react";
import { ArrowRight, CircleCheck, Loader2, Mail, Globe, Smartphone, Layers, Terminal, Bot, Send, ShoppingCart, Sparkles, Monitor, Plug, PenTool, Server, HelpCircle, Store } from "lucide-react";
import { submitLead, type LeadState } from "@/app/(site)/actions";
import { services } from "@/lib/content";
import { cx } from "@/lib/format";
import { WhatsAppIcon } from "./whatsapp";
import { useI18n } from "./i18n-provider";

const icons: Record<string, React.ComponentType<{ className?: string }>> = { Globe, Smartphone, Layers, Terminal, Bot, Send, ShoppingCart, Sparkles, Monitor, Plug, PenTool, Server };

export function ContactForm({ service, budget, message }: { service?: string; budget?: string; message?: string }) {
  const { t, lang, wa } = useI18n();
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, null);
  const [pick, setPick] = useState(service ?? "");
  const digikit = pick === "digikit"; // a subscription, so budget and timeline do not apply
  const [via, setVia] = useState<"whatsapp" | "email">("whatsapp");
  const budgets = t.list("contact.budgets");
  const timelines = t.list("contact.timelines");
  const radio = "inline-block rounded-full border border-line px-4 py-2 text-sm text-muted transition peer-checked:border-brand peer-checked:bg-brand/10 peer-checked:text-ink";

  if (state?.ok && state.waText) {
    return (
      <div className="card overflow-hidden">
        <div className="relative p-8 text-center sm:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(500px_circle_at_50%_0%,rgba(37,211,102,0.18),transparent_70%)]" />
          <div className="relative">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#25D366]/15 text-[#25D366]"><CircleCheck className="size-8" /></span>
            <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">{t("contact.doneTitle", { ref: state.ref ?? "" })}</h2>
            <p className="mx-auto mt-3 max-w-md text-muted">{t("contact.doneDesc")}</p>
            <a href={wa(state.waText)} target="_blank" rel="noreferrer" className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-7 font-medium text-[#04210f] shadow-[0_8px_30px_-8px_rgba(37,211,102,0.8)]">
              <WhatsAppIcon className="size-5" /> {t("contact.doneCta")}
            </a>
            <p className="mt-4 text-xs text-muted">{t("contact.doneEmail")}</p>
          </div>
        </div>
        <ol className="grid border-t border-line text-sm sm:grid-cols-3">
          {t.list("contact.doneSteps").map((s, i) => (
            <li key={s} className="flex items-center gap-3 border-line p-5 last:border-0 sm:border-r"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink/5 font-mono text-xs text-brand">{i + 1}</span>{s}</li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <form action={action} className="card space-y-8 p-6 sm:p-8">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <input type="hidden" name="service" value={pick} />
      <input type="hidden" name="preferred_contact" value={via} />
      <input type="hidden" name="lang" value={lang} />

      <fieldset>
        <legend className="text-sm font-semibold">{t("contact.s1")}</legend>
        <p className="mt-4 text-xs font-medium text-muted">{t("contact.groupProducts")}</p>
        <button
          type="button"
          onClick={() => setPick("digikit")}
          aria-pressed={digikit}
          className={cx("mt-2 flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm transition", digikit ? "border-brand bg-brand/10 text-ink" : "border-line text-muted hover:border-ink/20 hover:text-ink")}
        >
          <Store className={cx("size-4 shrink-0", digikit && "text-brand")} />
          <span className="font-medium">{t("digikit.name")}</span>
          <span className="ml-auto shrink-0 rounded-full bg-ink/5 px-2.5 py-0.5 text-xs">{t("digikit.status")}</span>
        </button>
        <p className="mt-5 text-xs font-medium text-muted">{t("contact.groupSoftware")}</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {[...services.map((s) => ({ slug: s.slug, label: t(`svc.${s.slug}.short`), I: icons[s.icon] })), { slug: "", label: t("contact.notSure"), I: HelpCircle }].map(({ slug, label, I }) => (
            <button
              type="button"
              key={slug || "none"}
              onClick={() => setPick(slug)}
              className={cx("flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm transition", pick === slug ? "border-brand bg-brand/10 text-ink" : "border-line text-muted hover:border-ink/20 hover:text-ink")}
            >
              <I className={cx("size-4 shrink-0", pick === slug && "text-brand")} /> {label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-semibold sm:col-span-2">{t("contact.s2")}</legend>
        <div><label className="label" htmlFor="name">{t("contact.name")}</label><input id="name" name="name" required autoComplete="name" className="input" /></div>
        <div><label className="label" htmlFor="company">{t("contact.company")}</label><input id="company" name="company" autoComplete="organization" className="input" placeholder={t("contact.companyPh")} /></div>
        <div><label className="label" htmlFor="email">{t("contact.emailLabel")}</label><input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@company.com" /></div>
        <div>
          <label className="label" htmlFor="phone">{t("contact.phone")} {via === "whatsapp" && "*"}</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" required={via === "whatsapp"} className="input" placeholder="+880 17XX-XXXXXX" />
        </div>
        <div className="sm:col-span-2">
          <p className="label">{t("contact.sendTo")}</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setVia("whatsapp")} className={cx("flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm transition", via === "whatsapp" ? "border-[#25D366] bg-[#25D366]/10 text-ink" : "border-line text-muted")}>
              <WhatsAppIcon className="size-4 text-[#25D366]" /> WhatsApp <span className="hidden text-xs text-muted sm:inline">{t("contact.fastest")}</span>
            </button>
            <button type="button" onClick={() => setVia("email")} className={cx("flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm transition", via === "email" ? "border-brand bg-brand/10 text-ink" : "border-line text-muted")}>
              <Mail className="size-4" /> {t("contact.email")}
            </button>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="mb-3 text-sm font-semibold">{t("contact.s3")}</legend>
        {!digikit && <div>
          <p className="label">{t("contact.budget")}</p>
          <div className="flex flex-wrap gap-2">
            {budget && !budgets.includes(budget) && (
              <label className="cursor-pointer"><input type="radio" name="budget" value={budget} defaultChecked className="peer sr-only" /><span className={radio}>{budget}</span></label>
            )}
            {budgets.map((b) => <label key={b} className="cursor-pointer"><input type="radio" name="budget" value={b} className="peer sr-only" /><span className={radio}>{b}</span></label>)}
          </div>
        </div>}
        {!digikit && <div>
          <p className="label">{t("contact.timeline")}</p>
          <div className="flex flex-wrap gap-2">
            {timelines.map((x, i) => <label key={x} className="cursor-pointer"><input type="radio" name="timeline" value={x} defaultChecked={i === 3} className="peer sr-only" /><span className={radio}>{x}</span></label>)}
          </div>
        </div>}
        <div>
          <label className="label" htmlFor="message">{t("contact.message")}</label>
          <textarea id="message" name="message" required rows={5} className="input resize-y" defaultValue={message} placeholder={t(digikit ? "digikit.contactPh" : "contact.messagePh")} />
        </div>
      </fieldset>

      {state?.error && <p className="text-sm text-red-400" role="alert">{state.error}</p>}
      <div className="flex flex-col items-start gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">{t("contact.privacy")}</p>
        <button disabled={pending} className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-ink px-7 text-sm font-medium text-bg transition hover:opacity-90 disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />} {t("contact.submit")} <ArrowRight className="size-4" />
        </button>
      </div>
    </form>
  );
}
