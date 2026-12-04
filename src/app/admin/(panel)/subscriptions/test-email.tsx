"use client";

import { useActionState } from "react";
import { Loader2, Mail } from "lucide-react";
import { testEmail } from "./actions";
import { btnSecondary } from "@/components/app/styles";

export function TestEmailButton() {
  const [state, action, pending] = useActionState(testEmail, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <button disabled={pending} className={btnSecondary}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />} Send test email</button>
      {state?.msg && <span className={`text-sm ${state.ok ? "text-emerald-400" : "text-red-400"}`}>{state.msg}</span>}
    </form>
  );
}
