"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { btnPrimary } from "@/components/app/styles";
import { changePassword, updateProfile, type ProfileState } from "./actions";

function Status({ s }: { s: ProfileState }) {
  if (s?.error) return <p className="text-sm text-red-400" role="alert">{s.error}</p>;
  if (s?.ok) return <p className="flex items-center gap-1.5 text-sm text-emerald-400" role="status"><Check className="size-4" /> {s.msg}</p>;
  return null;
}

type Details = { name: string; email: string; company: string; phone: string; country: string; address: string };

export function ProfileForm({ details }: { details: Details }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  return (
    <form action={action} className="space-y-4 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="p-name">Your name</label><input id="p-name" name="name" required maxLength={120} defaultValue={details.name} className="input" autoComplete="name" /></div>
        <div><label className="label" htmlFor="p-company">Company / brand</label><input id="p-company" name="company" required maxLength={160} defaultValue={details.company} className="input" autoComplete="organization" /></div>
        <div><label className="label" htmlFor="p-phone">Phone / WhatsApp</label><input id="p-phone" name="phone" maxLength={60} defaultValue={details.phone} className="input" autoComplete="tel" inputMode="tel" /></div>
        <div><label className="label" htmlFor="p-country">Country</label><input id="p-country" name="country" maxLength={80} defaultValue={details.country} className="input" autoComplete="country-name" /></div>
      </div>
      <div><label className="label" htmlFor="p-address">Address (for invoices)</label><textarea id="p-address" name="address" rows={2} maxLength={300} defaultValue={details.address} className="input" autoComplete="street-address" /></div>
      <div>
        <label className="label" htmlFor="p-email">Login email</label>
        <input id="p-email" value={details.email} readOnly disabled className="input opacity-70" />
        <p className="mt-1.5 text-xs text-muted">To change the email you sign in with, open a support ticket and our team will update it for you.</p>
      </div>
      <Status s={state} />
      <button disabled={pending} className={btnPrimary}>{pending && <Loader2 className="size-4 animate-spin" />} Save changes</button>
    </form>
  );
}

function PasswordInput({ id, name, label, autoComplete }: { id: string; name: string; label: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} name={name} type={show ? "text" : "password"} required autoComplete={autoComplete} className="input pr-10" />
        <button type="button" onClick={() => setShow((v) => !v)} className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </div>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className="space-y-4 p-5">
      <PasswordInput id="pw-current" name="current" label="Current password" autoComplete="current-password" />
      <PasswordInput id="pw-next" name="next" label="New password (at least 8 characters)" autoComplete="new-password" />
      <PasswordInput id="pw-confirm" name="confirm" label="Repeat new password" autoComplete="new-password" />
      <Status s={state} />
      <button disabled={pending} className={btnPrimary}>{pending && <Loader2 className="size-4 animate-spin" />} Change password</button>
    </form>
  );
}
