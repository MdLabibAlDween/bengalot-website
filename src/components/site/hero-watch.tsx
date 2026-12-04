"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Floating widgets (Tawk chat, and the WhatsApp button when Tawk is off) stay hidden while a page's
 * hero is on screen. CSS hides them from the first paint on any page with [data-hero]; this sets
 * `data-hero-passed` on <html> once the visitor has scrolled past the hero, and tells Tawk to re-check.
 */
export function HeroWatch() {
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    const set = (passed: boolean) => {
      root.toggleAttribute("data-hero-passed", passed);
      window.dispatchEvent(new CustomEvent("bengalot:float"));
    };
    const hero = document.querySelector("[data-hero]");
    if (!hero) {
      set(false);
      return;
    }
    // "past the hero" = the hero no longer reaches below 40% of the screen height
    const io = new IntersectionObserver(([e]) => set(!e.isIntersecting), { rootMargin: "-40% 0px 0px 0px" });
    io.observe(hero);
    return () => {
      io.disconnect();
      set(false);
    };
  }, [path]);
  return null;
}
