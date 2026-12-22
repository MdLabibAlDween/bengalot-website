"use client";

/* eslint-disable @next/next/no-img-element -- private sample files are served by our own route */
import { useState, useTransition } from "react";
import { Check, CircleCheck, ExternalLink, FileText, Globe, Loader2 } from "lucide-react";
import { useI18n } from "@/components/site/i18n-provider";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { cx } from "@/lib/format";
import { sendAnswer, type AnswerState } from "./actions";

type S = { id: number; title: string; kind: "image" | "pdf" | "link"; url: string | null; note: string | null };
type Saved = { answered: boolean; pick: number | null; none: boolean; add: string; remove: string };

export function AnswerForm({ token, samples, saved }: { token: string; samples: S[]; saved: Saved }) {
  const { t, wa } = useI18n();
  const [pick, setPick] = useState(saved.pick);
  const [none, setNone] = useState(saved.none);
  const [add, setAdd] = useState(saved.add);
  const [remove, setRemove] = useState(saved.remove);
  const [answered, setAnswered] = useState(saved.answered);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<AnswerState["error"]>();
  const [pending, start] = useTransition();

  if (done) {
    return (
      <div role="status" className="card mx-auto max-w-2xl p-10 text-center">
        <CircleCheck className="mx-auto size-12 text-brand-2" />
        <h2 className="mt-4 text-2xl font-semibold">{t("samples.thanksTitle")}</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">{t("samples.thanksDesc")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={wa(t("wa.default"))} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-6 font-medium text-[#04210f]"><WhatsAppIcon className="size-5" /> {t("common.openWa")}</a>
          <button type="button" onClick={() => setDone(false)} className="h-11 rounded-full border border-line px-6 font-medium">{t("samples.edit")}</button>
        </div>
      </div>
    );
  }

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pick && !none) return setError("pick");
    const fd = new FormData();
    Object.entries({ token, sample: String(pick ?? ""), none: none ? "1" : "", add, remove }).forEach(([k, v]) => fd.set(k, v));
    setError(undefined);
    start(async () => {
      try {
        const r = await sendAnswer(fd);
        if (r.ok) {
          setAnswered(true);
          setDone(true);
        } else setError(r.error);
      } catch {
        setError("failed");
      }
    });
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      {answered && <p className="mx-auto max-w-2xl rounded-2xl border border-brand-2/40 bg-brand-2/5 px-5 py-3 text-center text-sm">{t("samples.already")}</p>}
      <div className="flex flex-wrap justify-center gap-5">
        {samples.map((s) => {
          const on = pick === s.id;
          const src = s.kind === "link" ? s.url! : `/files/sample/${s.id}?t=${token}`;
          return (
            <div key={s.id} className={cx("card group w-full overflow-hidden transition sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.875rem)]", on ? "border-brand shadow-[0_0_0_2px_var(--brand)]" : "hover:border-ink/20")}>
              <a href={src} target="_blank" rel="noreferrer" aria-label={s.title} className="relative block aspect-[4/3] overflow-hidden bg-ink/[0.04]">
                {s.kind === "image" ? (
                  <img src={src} alt="" className="size-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <span className="flex size-full flex-col items-center justify-center gap-2 text-sm text-muted">
                    {s.kind === "pdf" ? <FileText className="size-10" /> : <Globe className="size-10" />}
                    {t(s.kind === "pdf" ? "proposal.openPdf" : "proposal.openDemo")}
                  </span>
                )}
                <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-bg/80 backdrop-blur"><ExternalLink className="size-4" /></span>
              </a>
              <div className="p-5">
                <h2 className="font-semibold">{s.title}</h2>
                {s.note && <p className="mt-1 text-sm text-muted">{s.note}</p>}
                <button type="button" aria-pressed={on} onClick={() => { setPick(s.id); setNone(false); setError(undefined); }} className={cx("mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-medium transition", on ? "bg-brand text-white" : "border border-line hover:border-brand/50")}>
                  {on ? <><Check className="size-4" /> {t("proposal.chosen")}</> : t("samples.choose")}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card mx-auto max-w-2xl space-y-5 p-6">
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" checked={none} onChange={(e) => { setNone(e.target.checked); if (e.target.checked) setPick(null); setError(undefined); }} className="mt-0.5 size-4 accent-[var(--brand)]" />
          {t("samples.none")}
        </label>
        <div><label className="label" htmlFor="add">{t("samples.add")}</label><textarea id="add" rows={4} maxLength={3000} value={add} onChange={(e) => setAdd(e.target.value)} className="input" placeholder={t("samples.addPh")} /></div>
        <div><label className="label" htmlFor="remove">{t("samples.remove")}</label><textarea id="remove" rows={3} maxLength={3000} value={remove} onChange={(e) => setRemove(e.target.value)} className="input" placeholder={t("samples.removePh")} /></div>
        {error && <p role="alert" className="text-sm text-red-400">{t(error === "pick" ? "samples.pickFirst" : "samples.failed")}</p>}
        <button disabled={pending} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-bg transition hover:opacity-90 disabled:opacity-50">
          {pending && <Loader2 className="size-4 animate-spin" />} {t(answered ? "samples.update" : "samples.submit")}
        </button>
      </div>
    </form>
  );
}
