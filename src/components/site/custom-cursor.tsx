"use client";

import { useEffect, useRef, useState } from "react";

export const CURSOR_KEY = "bengalot-cursor";
export const CURSOR_EVENT = "bengalot:cursor";

export function cursorPreferred() {
  try { return localStorage.getItem(CURSOR_KEY) !== "off"; } catch { return true; }
}

const INTERACTIVE = "a, button, summary, label, select, [role='button'], [data-cursor]";
const TEXT = "input:not([type='radio']):not([type='checkbox']):not([type='hidden']), textarea, [contenteditable='true']";

/**
 * Premium cursor: an exact dot + a trailing ring with easing.
 * Grows over links/buttons, shows a label over elements with data-cursor="…",
 * hides over text fields, and is disabled for touch screens and reduced motion.
 */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  // visitor preference (navbar toggle), remembered in localStorage
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser-only preference after mount
    setEnabled(cursorPreferred());
    const on = (e: Event) => setEnabled((e as CustomEvent<boolean>).detail);
    window.addEventListener(CURSOR_EVENT, on);
    return () => window.removeEventListener(CURSOR_EVENT, on);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    const d = dot.current!, r = ring.current!, l = label.current!;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, visible = false;
    let scale = 1, targetScale = 1;

    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      scale += (targetScale - scale) * 0.2;
      d.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const setState = (target: Element | null) => {
      const text = target?.closest(TEXT);
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      const interactive = target?.closest(INTERACTIVE);
      root.dataset.cursorState = text ? "text" : labelled ? "label" : interactive ? "hover" : "default";
      l.textContent = labelled?.dataset.cursor ?? "";
      targetScale = labelled ? 2.6 : interactive ? 1.7 : 1;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        visible = true;
        rx = x;
        ry = y;
        root.dataset.cursorVisible = "1";
      }
      setState(e.target as Element);
    };
    const leave = () => { visible = false; delete root.dataset.cursorVisible; };
    const down = () => { targetScale *= 0.8; d.style.scale = "0.6"; };
    const up = (e: PointerEvent) => { d.style.scale = "1"; setState(e.target as Element); };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-custom-cursor");
      delete root.dataset.cursorState;
      delete root.dataset.cursorVisible;
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [enabled]);

  return (
    <div aria-hidden className="cursor-layer">
      <div ref={ring} className="cursor-ring"><span ref={label} className="cursor-label" /></div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
