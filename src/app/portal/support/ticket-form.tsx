"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { createTicket } from "../actions";
import { btnPrimary } from "@/components/app/styles";

const CATEGORIES = [
  { id: "problem", label: "Something isn't working" },
  { id: "change", label: "Change request" },
  { id: "billing", label: "Billing & payments" },
  { id: "question", label: "Question" },
  { id: "other", label: "Other" },
];

export function TicketForm({ projects }: { projects: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(createTicket, null);
  return (
    <form action={action} className="space-y-3 p-5">
      <div><label className="label" htmlFor="t-subject">Subject</label><input id="t-subject" name="subject" required maxLength={200} placeholder="e.g. Contact form isn't sending" className="input" /></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        <div>
          <label className="label" htmlFor="t-category">Type</label>
          <select id="t-category" name="category" defaultValue="question" className="input">
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="t-priority">Priority</label>
          <select id="t-priority" name="priority" defaultValue="normal" className="input">
            {["low", "normal", "high", "urgent"].map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
          </select>
        </div>
      </div>
      {projects.length > 0 && (
        <div>
          <label className="label" htmlFor="t-project">Related project (optional)</label>
          <select id="t-project" name="project_id" defaultValue="" className="input">
            <option value="">— None —</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      )}
      <div><label className="label" htmlFor="t-message">Details</label><textarea id="t-message" name="message" rows={5} required maxLength={4000} placeholder="What happened, where, and what you expected." className="input" /></div>
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button disabled={pending} className={`${btnPrimary} w-full justify-center`}>
        {pending && <Loader2 className="size-4 animate-spin" />} Start conversation
      </button>
    </form>
  );
}
