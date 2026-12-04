"use client";

import { useActionState } from "react";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";
import { saveIntegration } from "./actions";
import { btnPrimary } from "@/components/app/styles";

export type FieldDef = { key: string; label: string; secret: boolean; value: string; masked: string; source: "admin" | "env" | "default" | "empty"; placeholder?: string; help?: string; type?: string };

const sourceLabel = { admin: "saved in admin", env: "from .env", default: "default", empty: "not set" } as const;

function SecretInput({ f }: { f: FieldDef }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input name={f.key} type={show ? "text" : "password"} autoComplete="new-password" placeholder={f.masked ? `${f.masked}  (leave blank to keep)` : f.placeholder} className="input pr-10 font-mono" />
      <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label={show ? "Hide" : "Show"}>
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function SectionForm({ fields }: { fields: FieldDef[] }) {
  const [state, action, pending] = useActionState(saveIntegration, null);
  return (
    <form action={action} className="space-y-4 p-5">
      <input type="hidden" name="keys" value={fields.map((f) => f.key).join(",")} />
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={f.secret ? "sm:col-span-2" : ""}>
            <div className="mb-1 flex items-center gap-2">
              <label className="label !mb-0" htmlFor={f.key}>{f.label}</label>
              <span className={`rounded px-1.5 text-[10px] ${f.source === "admin" ? "bg-brand/15 text-brand" : f.source === "env" ? "bg-ink/10 text-muted" : f.source === "empty" ? "bg-amber-500/15 text-amber-400" : "bg-ink/5 text-muted"}`}>{sourceLabel[f.source]}</span>
            </div>
            {f.secret ? (
              <SecretInput f={f} />
            ) : (
              <input id={f.key} name={f.key} type={f.type ?? "text"} defaultValue={f.source === "admin" ? f.value : ""} placeholder={f.value || f.placeholder} className="input" />
            )}
            {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
            {f.source === "admin" && (
              <label className="mt-1 flex items-center gap-1.5 text-xs text-muted"><input type="checkbox" name={`clear_${f.key}`} /> clear (use .env / default)</label>
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button disabled={pending} className={btnPrimary}>{pending && <Loader2 className="size-4 animate-spin" />} Save</button>
        {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
        {state?.ok && <p className="flex items-center gap-1 text-sm text-emerald-400"><Check className="size-4" /> {state.msg}</p>}
      </div>
    </form>
  );
}
