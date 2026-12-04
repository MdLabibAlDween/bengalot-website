import { Check } from "lucide-react";
import { STAGES, STAGE_INFO, type Stage } from "@/lib/workflow";
import { cx } from "@/lib/format";

/** Compact horizontal tracker of the 7 project stages (scrolls on small screens). */
export function StageTracker({ stage }: { stage: Stage }) {
  const idx = STAGES.indexOf(stage);
  return (
    <ol className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
      {STAGES.map((s, i) => (
        <li
          key={s}
          className={cx(
            "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
            i < idx ? "border-brand-2/40 text-brand-2" : i === idx ? "border-brand bg-brand/10 text-ink" : "border-line text-muted",
          )}
        >
          {i < idx ? <Check className="size-3" /> : <span className="font-mono">{i + 1}</span>}
          {STAGE_INFO[s].label}
        </li>
      ))}
    </ol>
  );
}
