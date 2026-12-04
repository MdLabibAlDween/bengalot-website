"use client";

import { useActionState } from "react";
import { createTicket } from "../actions";
import { btnPrimary } from "@/components/app/styles";

export function TicketForm() {
  const [state, action, pending] = useActionState(createTicket, null);
  return (
    <form action={action} className="space-y-3 p-5" key={state?.ok ? "sent" : "new"}>
      <div><label className="label">Subject</label><input name="subject" required className="input" /></div>
      <div>
        <label className="label">Priority</label>
        <select name="priority" defaultValue="normal" className="input">
          {["low", "normal", "high", "urgent"].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div><label className="label">Details</label><textarea name="message" rows={5} required className="input" /></div>
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state?.ok && <p className="text-sm text-emerald-400">Ticket submitted — we&apos;ll be in touch soon.</p>}
      <button disabled={pending} className={`${btnPrimary} w-full justify-center`}>Submit ticket</button>
    </form>
  );
}
