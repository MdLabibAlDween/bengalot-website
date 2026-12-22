"use client";

/* eslint-disable @next/next/no-img-element -- private sample files are served by our own route */
import { useRef, useState, useTransition } from "react";
import { Check, Copy, ExternalLink, FileText, Globe, Link2, Loader2, Trash2, Upload } from "lucide-react";
import { btnDanger, btnPrimary, btnSecondary } from "@/components/app/styles";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { cx } from "@/lib/format";
import { addSample, createSampleLink, deleteSampleLink, removeSample } from "./actions";

type S = { id: number; title: string; service: string | null; kind: "image" | "pdf" | "link"; url: string | null; note: string | null };
type Svc = { slug: string; short: string };

const waBtn = "inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 text-sm font-medium text-[#04210f] transition hover:opacity-90";

function Panel({ title, action, className, children }: { title: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cx("rounded-2xl border border-line bg-surface/60", className)}>
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5"><h2 className="text-sm font-semibold">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export function ShareButtons({ url, wa }: { url: string; wa: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <a href={wa} target="_blank" rel="noreferrer" className={waBtn}><WhatsAppIcon className="size-4" /> Send on WhatsApp</a>
      <button type="button" onClick={() => navigator.clipboard.writeText(url).then(() => setDone(true))} className={btnSecondary}>
        {done ? <Check className="size-4" /> : <Copy className="size-4" />} {done ? "Copied" : "Copy link"}
      </button>
      <a href={url} target="_blank" rel="noreferrer" className={btnSecondary}><ExternalLink className="size-4" /> Open</a>
    </div>
  );
}

export function DeleteLink({ id, name }: { id: number; name: string }) {
  const [busy, start] = useTransition();
  return (
    <button type="button" disabled={busy} className={btnDanger} onClick={() => { if (confirm(`Delete the link for ${name}? It stops working and their answer is removed.`)) start(() => deleteSampleLink(id)); }}>
      <Trash2 className="size-4" /> Delete
    </button>
  );
}

export function SamplesBoard({ samples, services }: { samples: S[]; services: Svc[] }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [filter, setFilter] = useState("");
  const [mode, setMode] = useState<"file" | "link">("file");
  const [upErr, setUpErr] = useState<string>();
  const [err, setErr] = useState<string>();
  const [made, setMade] = useState<{ url: string; wa: string; name: string } | null>(null);
  const [uploading, startUpload] = useTransition();
  const [creating, startCreate] = useTransition();
  const [removing, startRemove] = useTransition();
  const upForm = useRef<HTMLFormElement>(null);
  const sendForm = useRef<HTMLFormElement>(null);

  const used = services.filter((v) => samples.some((x) => x.service === v.slug));
  const shown = filter ? samples.filter((x) => x.service === filter) : samples;
  const chosen = picked.filter((id) => samples.some((x) => x.id === id));
  const toggle = (id: number) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const upload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file");
    if (file instanceof File && file.size > 15 * 1024 * 1024) return setUpErr("That file is larger than 15 MB.");
    setUpErr(undefined);
    startUpload(async () => {
      try {
        const r = await addSample(fd);
        if (r.id) {
          const id = r.id;
          setPicked((p) => [...p, id]); // a new upload is usually the one being sent
          setFilter("");
          upForm.current?.reset();
        } else setUpErr(r.error);
      } catch {
        setUpErr("Upload failed. Check your connection and try again.");
      }
    });
  };

  const create = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    chosen.forEach((id) => fd.append("sample", String(id)));
    setErr(undefined);
    startCreate(async () => {
      try {
        const r = await createSampleLink(fd);
        if (r.url && r.wa && r.name) {
          setMade({ url: r.url, wa: r.wa, name: r.name });
          setPicked([]);
          sendForm.current?.reset();
        } else setErr(r.error);
      } catch {
        setErr("Could not create the link. Try again.");
      }
    });
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <Panel title="1. Upload a sample">
          <form ref={upForm} onSubmit={upload} className="grid gap-3 p-5 sm:grid-cols-2">
            <div className="flex gap-1 rounded-lg border border-line p-0.5 text-sm sm:col-span-2">
              {(["file", "link"] as const).map((m) => (
                <button type="button" key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={cx("flex-1 rounded-md py-1.5", mode === m ? "bg-ink/10 text-ink" : "text-muted")}>
                  {m === "file" ? "PDF or image" : "Demo website link"}
                </button>
              ))}
            </div>
            <div className="sm:col-span-2">
              {mode === "file" ? (
                <input key="file" name="file" type="file" required aria-label="PDF or image file" accept="application/pdf,image/png,image/jpeg,image/webp,image/gif" className="input file:mr-3 file:rounded-md file:border-0 file:bg-ink/10 file:px-3 file:py-1 file:text-ink" />
              ) : (
                <input key="url" name="url" type="url" required aria-label="Demo website link" placeholder="https://demo.example.com" className="input" />
              )}
            </div>
            <input name="title" aria-label="Sample name" placeholder="Name (e.g. Restaurant website)" maxLength={120} className="input" />
            <select name="service" aria-label="Service" defaultValue="" className="input">
              <option value="">Any service</option>
              {services.map((v) => <option key={v.slug} value={v.slug}>{v.short}</option>)}
            </select>
            <input name="note" aria-label="Note for the customer" placeholder="Short note the customer will see (optional)" maxLength={500} className="input sm:col-span-2" />
            {upErr && <p role="alert" className="text-sm text-red-400 sm:col-span-2">{upErr}</p>}
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button disabled={uploading} className={btnSecondary}>{uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} {uploading ? "Uploading…" : "Add to my samples"}</button>
              <span className="text-xs text-muted">PDF, PNG, JPG, WEBP or GIF, up to 15 MB</span>
            </div>
          </form>
        </Panel>

        <Panel title="2. Choose what to send" action={<span className="text-xs text-muted">{chosen.length} selected</span>}>
          {used.length > 0 && (
            <div className="flex flex-wrap gap-2 px-5 pt-4">
              {[{ slug: "", short: "All" }, ...used].map((v) => (
                <button type="button" key={v.slug} aria-pressed={filter === v.slug} onClick={() => setFilter(v.slug)} className={cx("rounded-full border px-3 py-1 text-xs transition", filter === v.slug ? "border-brand bg-brand/10 text-ink" : "border-line text-muted hover:text-ink")}>{v.short}</button>
              ))}
            </div>
          )}
          {shown.length ? (
            <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
              {shown.map((x) => {
                const on = chosen.includes(x.id);
                const href = x.kind === "link" ? x.url! : `/files/sample/${x.id}`;
                return (
                  <div key={x.id} className={cx("overflow-hidden rounded-xl border transition", on ? "border-brand ring-2 ring-brand/30" : "border-line")}>
                    <button type="button" aria-pressed={on} aria-label={`Select ${x.title}`} onClick={() => toggle(x.id)} className="relative block aspect-[4/3] w-full bg-ink/[0.04]">
                      {x.kind === "image" ? (
                        <img src={href} alt="" loading="lazy" className="size-full object-cover object-top" />
                      ) : (
                        <span className="grid size-full place-items-center text-muted">{x.kind === "pdf" ? <FileText className="size-8" /> : <Globe className="size-8" />}</span>
                      )}
                      <span className={cx("absolute right-2 top-2 grid size-6 place-items-center rounded-md border", on ? "border-brand bg-brand text-white" : "border-line bg-bg/90")}>{on && <Check className="size-4" />}</span>
                    </button>
                    <div className="flex items-center gap-1 p-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium" title={x.title}>{x.title}</p>
                        <p className="text-[11px] uppercase text-muted">{x.kind}</p>
                      </div>
                      <a href={href} target="_blank" rel="noreferrer" aria-label={`Open ${x.title}`} className="grid size-8 place-items-center text-muted hover:text-ink"><ExternalLink className="size-4" /></a>
                      <button type="button" disabled={removing} aria-label={`Remove ${x.title}`} className="grid size-8 place-items-center text-muted hover:text-red-400" onClick={() => { if (confirm(`Remove "${x.title}" from your samples? Links you already sent keep working.`)) startRemove(() => removeSample(x.id)); }}><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted">No samples yet. Upload your first PDF, image or demo link above.</p>
          )}
        </Panel>
      </div>

      <Panel title="3. Create the customer's link" className="xl:sticky xl:top-6">
        {made && (
          <div role="status" className="space-y-3 border-b border-line bg-emerald-500/5 p-5">
            <p className="flex items-center gap-1.5 text-sm font-medium"><Check className="size-4 text-emerald-400" /> The link for {made.name} is ready</p>
            <p className="break-all font-mono text-xs text-muted">{made.url}</p>
            <ShareButtons key={made.url} url={made.url} wa={made.wa} />
          </div>
        )}
        <form ref={sendForm} onSubmit={create} className="space-y-3 p-5">
          <div><label className="label" htmlFor="sl-name">Customer name</label><input id="sl-name" name="name" required maxLength={80} className="input" /></div>
          <div>
            <label className="label" htmlFor="sl-phone">WhatsApp number</label>
            <input id="sl-phone" name="phone" type="tel" placeholder="01XXXXXXXXX" className="input" />
            <p className="mt-1 text-xs text-muted">Leave empty to choose the chat in WhatsApp.</p>
          </div>
          <div><label className="label" htmlFor="sl-project">What it&apos;s for (optional)</label><input id="sl-project" name="project" maxLength={120} placeholder="e.g. Restaurant website" className="input" /></div>
          <div><label className="label" htmlFor="sl-msg">Message on their page (optional)</label><textarea id="sl-msg" name="message" rows={3} maxLength={1000} className="input" /></div>
          <div><label className="label" htmlFor="sl-lang">Language</label><select id="sl-lang" name="lang" defaultValue="bn" className="input"><option value="bn">বাংলা</option><option value="en">English</option></select></div>
          {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
          <button disabled={creating || !chosen.length} className={cx(btnPrimary, "w-full justify-center disabled:opacity-50")}>
            {creating ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />} {chosen.length ? `Create link with ${chosen.length} sample${chosen.length > 1 ? "s" : ""}` : "Select samples first"}
          </button>
        </form>
      </Panel>
    </div>
  );
}
