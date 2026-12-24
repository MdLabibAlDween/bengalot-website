"use client";

import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { loginClient, loginStaff } from "./actions";

export function LoginForm({ area }: { area: "staff" | "client" }) {
  const [state, action, pending] = useActionState(area === "staff" ? loginStaff : loginClient, null);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">{area === "staff" ? "Staff email" : "Client ID or email"}</label>
        <input id="email" name="email" type={area === "staff" ? "email" : "text"} autoCapitalize="none" autoComplete="username" required className="input" placeholder={area === "staff" ? "you@bengalot.com" : "BSA-C0001"} />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" placeholder="••••••••" />
      </div>
      {state?.error && <p className="text-sm text-red-400" role="alert">{state.error}</p>}
      <button disabled={pending} className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-bg transition hover:opacity-90 disabled:opacity-60">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />} {area === "staff" ? "Sign in to admin" : "Sign in"}
      </button>
    </form>
  );
}
