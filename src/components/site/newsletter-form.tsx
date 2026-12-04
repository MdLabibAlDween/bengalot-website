"use client";

import { useActionState, useEffect, useRef } from "react";
import { Check, Loader2 } from "lucide-react";
import { subscribe, type SubscribeState } from "@/app/(site)/actions";
import { cx } from "@/lib/format";
import { useI18n } from "./i18n-provider";

export function NewsletterForm({ placeholder, button }: { placeholder: string; button: string }) {
  const { lang } = useI18n();
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);

  return (
    <div className="mt-6 max-w-sm">
      <form ref={form} action={action} className="flex gap-2">
        <input type="hidden" name="lang" value={lang} />
        {/* honeypot: hidden from people, bots fill it in */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
        <input name="email" type="email" required placeholder={placeholder} aria-label={placeholder} className="input h-10 !rounded-full !py-0 text-sm" />
        <button disabled={pending} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-medium text-bg transition hover:opacity-90 disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />}
          {button}
        </button>
      </form>
      {state && (
        <p role="status" className={cx("mt-2 flex items-center gap-1.5 text-xs", state.ok ? "text-emerald-400" : "text-red-400")}>
          {state.ok && <Check className="size-3.5" />}
          {state.msg}
        </p>
      )}
    </div>
  );
}
