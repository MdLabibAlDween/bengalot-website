"use client";

import { useEffect, useState } from "react";
import { MousePointer2, MousePointerClick } from "lucide-react";
import { cx } from "@/lib/format";
import { CURSOR_EVENT, CURSOR_KEY, cursorPreferred } from "./custom-cursor";

/** Lets visitors switch the premium cursor on/off. Hidden on touch screens. */
export function CursorToggle({ className, small = false }: { className?: string; small?: boolean }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser-only preference after mount
    setOn(cursorPreferred());
  }, []);
  const toggle = () => {
    const next = !on;
    setOn(next);
    try { localStorage.setItem(CURSOR_KEY, next ? "on" : "off"); } catch {}
    window.dispatchEvent(new CustomEvent(CURSOR_EVENT, { detail: next }));
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Use the normal cursor" : "Use the premium cursor"}
      title={on ? "Premium cursor: on" : "Premium cursor: off"}
      className={cx("relative hidden shrink-0 place-items-center rounded-full text-muted transition hover:bg-ink/[0.06] hover:text-ink pointer-fine:grid", small ? "size-8" : "size-9", on && "text-brand", className)}
    >
      {on ? <MousePointerClick className="size-4" /> : <MousePointer2 className="size-4" />}
      {on && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-brand-2 shadow-[0_0_6px_var(--brand-2)]" />}
    </button>
  );
}
