"use client";

/* eslint-disable @next/next/no-img-element -- private design files are served by our own route */
import { useActionState, useState } from "react";
import { Check, CircleCheck, ExternalLink, FileText, Globe, Loader2 } from "lucide-react";
import { chooseDesign, type ChoiceState } from "./actions";
import { useI18n } from "@/components/site/i18n-provider";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { cx } from "@/lib/format";

type D = { id: number; title: string; kind: "image" | "pdf" | "link"; url: string | null; note: string | null };

export function ChooseForm({ token, designs, chosen }: { token: string; designs: D[]; chosen: number | null }) {
  const { t, wa } = useI18n();
  const [state, action, pending] = useActionState<ChoiceState, FormData>(chooseDesign, null);
  const [pick, setPick] = useState<number | null>(chosen);
  const src = (d: D) => (d.kind === "link" ? d.url! : `/files/design/${d.id}?t=${token}`);

  if (state?.ok) {
    return (
      <div className="card mx-auto max-w-2xl p-10 text-center">
        <CircleCheck className="mx-auto size-12 text-brand-2" />
        <h2 className="mt-4 text-2xl font-semibold">{t("proposal.thanksTitle")}</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">{t("proposal.thanksDesc")}</p>
        <a href={wa(t("wa.default"))} target="_blank" rel="noreferrer" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-6 font-medium text-[#04210f]">
          <WhatsAppIcon className="size-5" /> {t("common.openWa")}
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="design_id" value={pick ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {designs.map((d, i) => {
          const on = pick === d.id;
          return (
            <div key={d.id} className={cx("card group overflow-hidden transition", on ? "border-brand shadow-[0_0_0_2px_var(--brand)]" : "hover:border-ink/20")}>
              <a href={src(d)} target="_blank" rel="noreferrer" className="relative block aspect-[4/3] overflow-hidden bg-ink/[0.04]">
                {d.kind === "image" ? (
                  <img src={src(d)} alt={d.title} className="size-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <span className="grid size-full place-items-center text-muted">
                    <span className="flex flex-col items-center gap-2 text-sm">{d.kind === "pdf" ? <FileText className="size-10" /> : <Globe className="size-10" />}{d.kind === "pdf" ? t("proposal.openPdf") : t("proposal.openDemo")}</span>
                  </span>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-bg/80 px-2.5 py-0.5 text-xs font-medium backdrop-blur">{String.fromCharCode(65 + i)}</span>
                <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-bg/80 backdrop-blur"><ExternalLink className="size-4" /></span>
              </a>
              <div className="p-5">
                <h3 className="font-semibold">{d.title}</h3>
                {d.note && <p className="mt-1 text-sm text-muted">{d.note}</p>}
                <button
                  type="button"
                  onClick={() => setPick(d.id)}
                  className={cx("mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full text-sm font-medium transition", on ? "bg-brand text-white" : "border border-line hover:border-brand/50")}
                >
                  {on ? <><Check className="size-4" /> {t("proposal.chosen")}</> : t("proposal.choose")}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card mx-auto max-w-2xl space-y-4 p-6">
        <label className="label" htmlFor="customization">{t("proposal.customization")}</label>
        <textarea id="customization" name="customization" rows={4} className="input" placeholder={t("proposal.customizationPh")} />
        {state?.error && <p className="text-sm text-red-400">{state.error === "pick" ? t("proposal.pickFirst") : state.error === "locked" ? t("proposal.lockedTitle") : t("proposal.notFound")}</p>}
        <button disabled={pending || !pick} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-bg transition hover:opacity-90 disabled:opacity-50">
          {pending && <Loader2 className="size-4 animate-spin" />} {t("proposal.submit")}
        </button>
      </div>
    </form>
  );
}
