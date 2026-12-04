"use client";

import { useActionState, useState } from "react";
import { Check, Copy, KeyRound, RefreshCw } from "lucide-react";
import { grantPortalAccess, resetClientPassword, type PortalAccessState } from "../../actions";
import { btnPrimary, btnSecondary } from "@/components/app/styles";

function genPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const a = new Uint32Array(12);
  crypto.getRandomValues(a);
  return Array.from(a, (n) => chars[n % chars.length]).join("").replace(/(.{4})(?=.)/g, "$1-");
}

/** After creating/resetting a login: send it to the client on WhatsApp or copy it. */
function Handoff({ state }: { state: NonNullable<PortalAccessState> }) {
  const [copied, setCopied] = useState(false);
  const loginUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/login`;
  const msg = [
    `Hi ${state.name?.split(" ")[0] ?? ""}! 👋 Your Bengalot client portal is ready.`,
    ``,
    `🔗 ${loginUrl}`,
    `📧 ${state.email}`,
    `🔑 ${state.password}`,
    ``,
    `There you can follow your project, approve milestones, pay invoices with ZiniPay (bKash, Nagad, Rocket, card) and open support tickets.`,
  ].join("\n");
  const phone = (state.phone ?? "").replace(/\D/g, "");
  return (
    <div className="space-y-3 p-5">
      <p className="flex items-center gap-2 text-sm text-emerald-400"><Check className="size-4" /> {state.msg}</p>
      <div className="rounded-xl border border-line bg-ink/[0.03] p-3 font-mono text-xs leading-relaxed">
        <p>{loginUrl}</p>
        <p>{state.email}</p>
        <p className="text-brand">{state.password}</p>
      </div>
      <p className="text-xs text-muted">This password is shown only once. Send it to the client now.</p>
      <div className="flex flex-wrap gap-2">
        {phone.length >= 8 && (
          <a href={`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 text-sm font-medium text-[#04210f]">
            Send login on WhatsApp
          </a>
        )}
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(msg).then(() => setCopied(true))}
          className={btnSecondary}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy message"}
        </button>
      </div>
      {phone.length < 8 && <p className="text-xs text-amber-300/80">No phone number on this client — add one under Details to send on WhatsApp, or copy the message.</p>}
      <button type="button" onClick={() => window.location.reload()} className="text-xs text-muted hover:text-ink">Done — I&apos;ve sent it</button>
    </div>
  );
}

export function PortalAccessForm({ clientId, email }: { clientId: number; email: string }) {
  const [state, action, pending] = useActionState(grantPortalAccess, null);
  const [pw, setPw] = useState("");
  if (state?.ok) return <Handoff state={state} />;
  return (
    <form action={action} className="space-y-3 p-5">
      <p className="text-sm text-muted">Create this client&apos;s portal login once the project is agreed on WhatsApp. Clients can&apos;t sign up themselves.</p>
      <input type="hidden" name="client_id" value={clientId} />
      <div><label className="label">Login email</label><input name="email" type="email" defaultValue={email} required className="input" /></div>
      <div>
        <label className="label">Temporary password (8+ chars)</label>
        <div className="flex gap-2">
          <input name="password" type="text" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} className="input font-mono" autoComplete="new-password" />
          <button type="button" onClick={() => setPw(genPassword())} className={btnSecondary} title="Generate a strong password"><RefreshCw className="size-4" /></button>
        </div>
      </div>
      {state?.msg && <p className="text-sm text-red-400">{state.msg}</p>}
      <button disabled={pending} className={`${btnPrimary} w-full justify-center`}><KeyRound className="size-4" /> Create portal login</button>
    </form>
  );
}

export function ResetPasswordForm({ userId }: { userId: number }) {
  const [state, action, pending] = useActionState(resetClientPassword, null);
  const [pw, setPw] = useState("");
  const [open, setOpen] = useState(false);
  if (state?.ok) return <Handoff state={state} />;
  if (!open) return <button type="button" onClick={() => { setPw(genPassword()); setOpen(true); }} className="text-xs text-brand hover:underline">Reset password</button>;
  return (
    <form action={action} className="mt-2 flex flex-wrap gap-2">
      <input type="hidden" name="user_id" value={userId} />
      <input name="password" type="text" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} className="input !h-9 flex-1 font-mono !py-0 text-xs" />
      <button disabled={pending} className={btnPrimary}>Set</button>
      {state?.msg && <p className="w-full text-xs text-red-400">{state.msg}</p>}
    </form>
  );
}
