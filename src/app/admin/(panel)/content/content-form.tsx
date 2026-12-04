"use client";

import { useActionState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { saveContent, resetField } from "./actions";
import { btnPrimary } from "@/components/app/styles";
import { cx } from "@/lib/format";

export type Field = { key: string; label: string; en: string; bn: string; enEdited: boolean; bnEdited: boolean; multi: boolean; single: boolean; preview?: string };

function Box({ name, value, multi, lang }: { name: string; value: string; multi: boolean; lang: "en" | "bn" }) {
  const rows = multi ? Math.min(10, Math.max(3, value.split("\n").length + 1)) : value.length > 90 ? 3 : 1;
  return rows === 1 ? (
    <input name={name} defaultValue={value} lang={lang} className="input" />
  ) : (
    <textarea name={name} defaultValue={value} rows={rows} lang={lang} className="input resize-y leading-relaxed" />
  );
}

export function ContentForm({ group, fields }: { group: string; fields: Field[] }) {
  const [state, action, pending] = useActionState(saveContent, null);
  return (
    <>
      <form id="content-form" action={action} className="space-y-4">
        <input type="hidden" name="group" value={group} />
        {fields.map((f) => (
          <div key={f.key} className="rounded-2xl border border-line bg-surface/60 p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium">{f.label}</p>
              <code className="rounded bg-ink/5 px-1.5 py-0.5 text-[11px] text-muted">{f.key}</code>
              {f.multi && <span className="text-[11px] text-muted">· one item per line</span>}
              {f.preview && <a href={f.preview} target="_blank" rel="noreferrer" className="ml-auto text-xs text-brand hover:underline">View on site ↗</a>}
            </div>
            <div className={cx("grid gap-3", !f.single && "lg:grid-cols-2")}>
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs text-muted">
                  {f.single ? "Value" : "English"}
                  {f.enEdited && <span className="rounded bg-brand/15 px-1.5 text-brand">edited</span>}
                  {f.enEdited && <button type="submit" form={`reset-en-${f.key}`} className="ml-auto flex items-center gap-1 hover:text-ink"><RotateCcw className="size-3" /> reset</button>}
                </div>
                <Box name={`en::${f.key}`} value={f.en} multi={f.multi} lang="en" />
              </div>
              {!f.single && (
                <div>
                  <div className="mb-1 flex items-center gap-2 text-xs text-muted">
                    বাংলা (Bangla)
                    {f.bnEdited && <span className="rounded bg-brand/15 px-1.5 text-brand">edited</span>}
                    {f.bnEdited && <button type="submit" form={`reset-bn-${f.key}`} className="ml-auto flex items-center gap-1 hover:text-ink"><RotateCcw className="size-3" /> reset</button>}
                  </div>
                  <Box name={`bn::${f.key}`} value={f.bn} multi={f.multi} lang="bn" />
                </div>
              )}
            </div>
          </div>
        ))}
      </form>
      {/* reset forms live outside the main form (forms can't nest) */}
      {fields.flatMap((f) =>
        (["en", "bn"] as const).filter((l) => (l === "en" ? f.enEdited : f.bnEdited)).map((l) => (
          <form key={`${l}-${f.key}`} id={`reset-${l}-${f.key}`} action={resetField} className="hidden">
            <input type="hidden" name="key" value={f.key} />
            <input type="hidden" name="lang" value={l} />
          </form>
        )),
      )}
      <div className="sticky bottom-4 z-10 mt-6 flex items-center justify-end gap-3 rounded-2xl border border-line bg-surface/90 p-3 backdrop-blur">
        {state?.ok && <p className="text-sm text-emerald-400">Saved — the live site is updated.</p>}
        <button form="content-form" disabled={pending} className={btnPrimary}>
          {pending && <Loader2 className="size-4 animate-spin" />} Save changes
        </button>
      </div>
    </>
  );
}
