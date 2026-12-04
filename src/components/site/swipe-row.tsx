"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/format";

/**
 * Phones (< md): one swipeable row (left ↔ right) with snap. The card closest to the centre is
 * "selected" — full size, brand ring and glow — the others shrink and dim. Dots below jump to a card.
 * Tablet / PC (md+): a normal grid (`gridClass`), nothing changes there.
 */
export function SwipeRow({
  children,
  initial = 0,
  gridClass = "md:grid md:grid-cols-3 md:gap-5",
  itemClass = "w-[78vw] min-[480px]:w-[62vw]",
  label,
}: {
  children: ReactNode;
  initial?: number;
  gridClass?: string;
  itemClass?: string;
  label?: string;
}) {
  const items = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(Math.min(initial, Math.max(0, items.length - 1)));

  // which card is nearest the centre of the strip
  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const card = c as HTMLElement;
      const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - mid);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setActive(best);
  }, []);

  const goTo = useCallback((i: number, smooth = true) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  }, []);

  // start on the initial (e.g. "most popular") card, only on phones
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) goTo(initial, false);
  }, [goTo, initial]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const on = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [measure]);

  return (
    <div>
      <div
        ref={track}
        role="list"
        aria-label={label}
        className={cx(
          // phones: full-width swipe strip; card width + side room add up to 100vw so every card (even the first/last) can sit in the centre
          "relative -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[11vw] pb-4 pt-3 [scrollbar-width:none] min-[480px]:px-[19vw]",
          // md+: plain grid
          "md:mx-0 md:overflow-visible md:p-0",
          gridClass,
        )}
      >
        {items.map((child, i) => (
          <div
            key={i}
            role="listitem"
            aria-current={i === active ? "true" : undefined}
            onClick={() => i !== active && goTo(i)}
            className={cx(
              "shrink-0 snap-center transition-[transform,opacity,filter] duration-300 ease-out md:w-auto md:shrink md:scale-100 md:opacity-100",
              itemClass,
              i === active
                ? "max-md:scale-100 max-md:[&>*]:border-brand/60 max-md:[&>*]:shadow-[0_0_0_1px_rgba(124,108,255,0.45),0_24px_60px_-20px_rgba(124,108,255,0.6)]"
                : "max-md:scale-[0.9] max-md:opacity-60 max-md:saturate-50",
            )}
          >
            {child}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="mt-1 flex justify-center gap-1.5 md:hidden">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1} / ${items.length}`}
              onClick={() => goTo(i)}
              className={cx("h-1.5 rounded-full transition-all duration-300", i === active ? "w-6 bg-brand" : "w-1.5 bg-ink/20")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
