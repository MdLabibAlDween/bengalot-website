"use client";

import { useEffect } from "react";

/** Opens WhatsApp shortly after the page is seen. Coming back with the Back button does not send the visitor away again. */
export function OpenWhatsApp({ url }: { url: string }) {
  useEffect(() => {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === "back_forward") return;
    const id = setTimeout(() => window.location.assign(url), 900);
    return () => clearTimeout(id);
  }, [url]);
  return null;
}
