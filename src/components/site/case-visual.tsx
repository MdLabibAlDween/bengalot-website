import Image from "next/image";
import { ServiceVisual } from "@/components/site/mockups";
import { cx } from "@/lib/format";

export type CaseShots = { desktop: string; phone: string };

/** Real screenshots when the project has them (desktop with the phone view in front), otherwise the service illustration. */
export function CaseVisual({ service, shots }: { service: string; shots?: CaseShots }) {
  if (!shots) return <ServiceVisual slug={service} />;
  const frame = "relative overflow-hidden border border-ink/15 bg-surface shadow-2xl shadow-black/40";
  return (
    <div className="relative pr-[7%]">
      <div className={cx(frame, "aspect-[16/10] rounded-xl")}>
        <Image src={shots.desktop} alt="" fill sizes="(min-width: 1024px) 560px, 90vw" className="object-cover object-top" />
      </div>
      <div className={cx(frame, "!absolute right-0 top-[20%] aspect-[9/19] w-[21%] rounded-lg sm:rounded-xl")}>
        <Image src={shots.phone} alt="" fill sizes="140px" className="object-cover object-top" />
      </div>
    </div>
  );
}

/** Client name, linked to the live site when there is one. */
export function CaseClient({ client, url }: { client: string; url?: string }) {
  if (!url) return <>{client}</>;
  return <a href={url} target="_blank" rel="noopener" className="text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink">{client}</a>;
}
