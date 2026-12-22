import { Check } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, btnSecondary } from "@/components/app/shell";
import { requireStaff } from "@/lib/auth";
import { services } from "@/lib/content";
import { date } from "@/lib/format";
import { librarySamples, linkSamples, sampleLinks, shareUrls } from "@/lib/samples";
import { markSeen } from "./actions";
import { DeleteLink, SamplesBoard, ShareButtons } from "./board";

export default async function SamplesPage() {
  await requireStaff(["admin", "staff"]);
  const links = await Promise.all(sampleLinks().map(async (l) => ({ ...l, samples: linkSamples(l.id), ...(await shareUrls(l)) })));
  return (
    <>
      <PageHeader title="Send samples" desc="Upload samples, choose some for a customer and send the link on WhatsApp. Their answer shows up below." />
      <SamplesBoard samples={librarySamples()} services={services.map((s) => ({ slug: s.slug, short: s.short }))} />

      <Panel title="Links and answers" className="mt-6">
        {links.length === 0 && <Empty>No links yet. When you create one, it stays here with the customer&apos;s answer.</Empty>}
        <ul className="divide-y divide-line">
          {links.map((l) => {
            const chosen = l.samples.find((s) => s.id === l.chosen_id);
            return (
              <li key={l.id} className="space-y-4 p-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="font-medium">{l.name}</h3>
                  <Badge status={!l.decided_at ? "draft" : l.seen ? "completed" : "new"}>{!l.decided_at ? "Waiting for answer" : l.seen ? "Answered" : "New answer"}</Badge>
                  <span className="text-sm text-muted">{[l.project, l.phone, `sent ${date(l.created_at)}`].filter(Boolean).join(" · ")}</span>
                </div>
                {l.decided_at ? (
                  <dl className="grid gap-4 rounded-xl border border-line bg-ink/[0.02] p-4 text-sm sm:grid-cols-3">
                    <div><dt className="text-xs text-muted">Chose</dt><dd className="mt-1 font-medium">{l.wants_none ? "None of these, wants other samples" : chosen?.title ?? "—"}</dd></div>
                    <div><dt className="text-xs text-muted">Wants added</dt><dd className="mt-1 whitespace-pre-wrap break-words">{l.add_text ?? "—"}</dd></div>
                    <div><dt className="text-xs text-muted">Doesn&apos;t want</dt><dd className="mt-1 whitespace-pre-wrap break-words">{l.remove_text ?? "—"}</dd></div>
                  </dl>
                ) : (
                  <p className="text-sm text-muted">Samples: {l.samples.map((s) => s.title).join(", ")}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <ShareButtons url={l.url} wa={l.wa} />
                  {!l.seen && <form action={markSeen}><input type="hidden" name="id" value={l.id} /><button className={btnSecondary}><Check className="size-4" /> Mark as read</button></form>}
                  <DeleteLink id={l.id} name={l.name} />
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>
    </>
  );
}
