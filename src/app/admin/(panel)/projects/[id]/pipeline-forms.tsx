"use client";

import { useActionState, useState } from "react";
import { Check, Copy, Loader2, Upload } from "lucide-react";
import { addDesign, saveQuote, sendProof, startHostingPlan, type WfState } from "./workflow-actions";
import { btnPrimary, btnSecondary } from "@/components/app/styles";
import { cx } from "@/lib/format";

const Msg = ({ s }: { s: WfState }) =>
  s?.error ? <p className="text-sm text-red-400">{s.error}</p> : s?.msg ? <p className="flex items-center gap-1.5 text-sm text-emerald-400"><Check className="size-4" />{s.msg}</p> : null;

export function DesignForm({ projectId }: { projectId: number }) {
  const [state, action, pending] = useActionState(addDesign, null);
  const [mode, setMode] = useState<"file" | "link">("file");
  return (
    <form action={action} className="space-y-3 border-t border-line p-4">
      <input type="hidden" name="project_id" value={projectId} />
      <div className="flex gap-1 rounded-lg border border-line p-0.5 text-xs">
        {(["file", "link"] as const).map((m) => (
          <button type="button" key={m} onClick={() => setMode(m)} className={`flex-1 rounded-md py-1.5 ${mode === m ? "bg-ink/10 text-ink" : "text-muted"}`}>
            {m === "file" ? "Image / PDF" : "Demo website link"}
          </button>
        ))}
      </div>
      <input name="title" placeholder="Option name (e.g. Modern dark, Option A)" className="input" />
      {mode === "file" ? (
        <input name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" className="input file:mr-3 file:rounded-md file:border-0 file:bg-ink/10 file:px-3 file:py-1 file:text-ink" />
      ) : (
        <input name="url" type="url" placeholder="https://demo.yoursite.com" className="input" />
      )}
      <input name="note" placeholder="Short note for the client (optional)" className="input" />
      <Msg s={state} />
      <button disabled={pending} className={btnSecondary}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Add design option</button>
    </form>
  );
}

export function QuoteForm({ projectId, quote, currency, locked, canStart }: { projectId: number; quote: number | null; currency: string; locked: boolean; canStart: boolean }) {
  const [state, action, pending] = useActionState(saveQuote, null);
  const [amount, setAmount] = useState(quote ? String(quote / 100) : "");
  const [cur, setCur] = useState(currency);
  return (
    <form action={action} className="space-y-3 p-4">
      <input type="hidden" name="project_id" value={projectId} />
      <div className="grid grid-cols-[90px_1fr] gap-2">
        <select name="currency" aria-label="Currency" value={cur} onChange={(e) => setCur(e.target.value)} className="input" disabled={locked}>
          {["BDT", "USD", "EUR", "GBP"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <input name="quote" aria-label="Agreed project price" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Agreed project price" className="input" disabled={locked} />
      </div>
      <p className="text-xs text-muted">{locked ? "The bill is already sent. Void it in Invoices to change the price." : "No advance payment. The client is billed after you send the tutorial video."}</p>
      <Msg s={state} />
      {!locked && (
        <div className="flex flex-wrap gap-2">
          {canStart && <button name="start" value="1" disabled={pending} className={btnPrimary}>{pending && <Loader2 className="size-4 animate-spin" />} Save & start building</button>}
          <button name="start" value="0" disabled={pending} className={btnSecondary}>Save price{canStart ? " only" : ""}</button>
        </div>
      )}
    </form>
  );
}

export function ProofForm({ projectId, video, url }: { projectId: number; video: string | null; url: string | null }) {
  const [state, action, pending] = useActionState(sendProof, null);
  const [v, setV] = useState(video ?? "");
  const [u, setU] = useState(url ?? "");
  return (
    <form action={action} className="space-y-3 p-4">
      <input type="hidden" name="project_id" value={projectId} />
      <div>
        <label className="label" htmlFor="proof-video">Tutorial video link</label>
        <input id="proof-video" name="proof_video_url" type="url" required value={v} onChange={(e) => setV(e.target.value)} placeholder="https://youtu.be/…" className="input" />
        <p className="mt-1 text-xs text-muted">Record the finished software working and show how to use it. An unlisted YouTube or shared Google Drive link works well.</p>
      </div>
      <div>
        <label className="label" htmlFor="proof-live">Live link to try it (optional)</label>
        <input id="proof-live" name="preview_url" type="url" value={u} onChange={(e) => setU(e.target.value)} placeholder="https://preview.clientsite.com" className="input" />
      </div>
      <Msg s={state} />
      <button disabled={pending} className={btnPrimary}>{pending && <Loader2 className="size-4 animate-spin" />} {video ? "Update video" : "Send video to client"}</button>
    </form>
  );
}

export function HostingForm({ projectId, tiers, currency, projectName }: { projectId: number; tiers: { name: string; amount: number }[]; currency: string; projectName: string }) {
  const [state, action, pending] = useActionState(startHostingPlan, null);
  const [tier, setTier] = useState(0);
  const [amount, setAmount] = useState(String(tiers[0]?.amount ?? ""));
  const pick = (i: number) => {
    setTier(i);
    setAmount(String(tiers[i].amount));
  };
  return (
    <form action={action} className="space-y-3 p-4">
      <input type="hidden" name="project_id" value={projectId} />
      <input type="hidden" name="currency" value={currency} />
      <div>
        <label className="label">Project size</label>
        <div className="grid grid-cols-3 gap-2">
          {tiers.map((t, i) => (
            <button key={t.name} type="button" onClick={() => pick(i)} className={cx("rounded-xl border px-3 py-2.5 text-left text-sm transition", tier === i ? "border-brand bg-brand/10" : "border-line hover:border-ink/20")}>
              <span className="block font-medium">{t.name}</span>
              <span className="block text-xs text-muted">৳{t.amount.toLocaleString("en-IN")}/month</span>
            </button>
          ))}
        </div>
      </div>
      <input key={tier} name="name" defaultValue={`Hosting & management (${tiers[tier]?.name ?? ""}) — ${projectName}`} className="input" />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Monthly amount ({currency})</label>
          <input name="amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label">First bill date</label>
          <input name="start_date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="input" />
        </div>
      </div>
      <p className="text-xs text-muted">Fixed monthly prices by project size. You can still type a different amount for a special client. (Change the standard prices in Site content → Prices → Maintenance &amp; Hosting.)</p>
      <Msg s={state} />
      <button disabled={pending} className={btnPrimary}>{pending && <Loader2 className="size-4 animate-spin" />} Start monthly plan</button>
    </form>
  );
}

export function CopyLink({ url, label = "Copy link" }: { url: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => navigator.clipboard.writeText(url).then(() => setDone(true))} className={btnSecondary}>
      {done ? <Check className="size-4" /> : <Copy className="size-4" />} {done ? "Copied" : label}
    </button>
  );
}
