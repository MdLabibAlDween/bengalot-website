"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Renders children at a fixed design width and scales them to fit the parent's width. */
export function Fit({ width, height, children, className, max = 1.25 }: { width: number; height: number; children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(max, e.contentRect.width / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, max]);
  const s = scale ?? 1;
  return (
    <div
      ref={ref}
      className={className}
      style={{ position: "relative", width: "100%", height: scale === null ? undefined : height * s, aspectRatio: scale === null ? `${width} / ${height}` : undefined }}
    >
      <div
        style={{
          width,
          height,
          transform: `scale(${s})`,
          transformOrigin: "top left",
          position: "absolute",
          left: 0,
          top: 0,
          visibility: scale === null ? "hidden" : "visible",
        }}
      >
        {children}
      </div>
    </div>
  );
}
