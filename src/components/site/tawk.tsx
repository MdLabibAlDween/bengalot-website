"use client";

import { useEffect } from "react";

type TawkApi = {
  customStyle?: unknown;
  onLoad?: () => void;
  showWidget?: () => void;
  hideWidget?: () => void;
  minimize?: () => void;
  isChatMaximized?: () => boolean;
  [k: string]: unknown;
};
declare global {
  interface Window { Tawk_API?: TawkApi; Tawk_LoadStart?: Date }
}

/**
 * Tawk.to live chat (IDs from Admin → Integrations).
 * Placed bottom-right; the WhatsApp button sits on the same row just to its left. Tawk's
 * greeting pop-ups (which we can't style) open above the bubble, so they never cover WhatsApp.
 */
const MAX_H = 440; // open chat window height on PC (Tawk's default is 520px)
const MIN_H = 300; // never squeeze it smaller than this
const GAP_BELOW_NAV = 20; // keep the window's top at least this far below the navbar

export function TawkChat({ propertyId, widgetId }: { propertyId: string; widgetId: string }) {
  useEffect(() => {
    if (!/^[a-f0-9]{24}$/i.test(propertyId) || !/^[a-z0-9]{6,20}$/i.test(widgetId)) return;
    // hidden while the navbar menu is open or a hero is on screen (flags set on <html> by the navbar / WhatsApp button)
    const apply = () => {
      const api = window.Tawk_API;
      if (!api) return;
      const root = document.documentElement;
      const inHero = !!document.querySelector("[data-hero]") && !root.hasAttribute("data-hero-passed");
      const menuOpen = root.hasAttribute("data-menu-open");
      const chatOpen = !!api.isChatMaximized?.();
      // Phones only: Tawk's chat is full-screen there and scrolls the page to the top while open, which
      // makes the hero "visible" again — closing the chat then looked like the page reloading and the
      // chat never opening. So on phones an open chat is left alone. On PC the chat is a small window
      // and Tawk restores it open on the next page load, so it must still collapse while the hero shows.
      const fullScreenChat = window.innerWidth < 640;
      if (inHero && !menuOpen && chatOpen && fullScreenChat) return;
      if (menuOpen || inHero) {
        // an open chat window ignores hideWidget, so collapse it to the bubble first (the conversation is kept)
        if (chatOpen) api.minimize?.();
        api.hideWidget?.();
      } else api.showWidget?.();
    };
    const existing = document.getElementById("tawk-script");
    if (existing) {
      apply();
    } else {
      window.Tawk_API = window.Tawk_API || {};
      window.Tawk_API.customStyle = {
        visibility: {
          desktop: { position: "br", xOffset: 20, yOffset: 32 },
          mobile: { position: "br", xOffset: 16, yOffset: 24 },
        },
      };
      window.Tawk_API.onLoad = apply;
      window.Tawk_LoadStart = new Date();
      const s = document.createElement("script");
      s.id = "tawk-script";
      s.async = true;
      s.src = `https://embed.tawk.to/${propertyId}/${widgetId}`;
      s.charset = "UTF-8";
      s.setAttribute("crossorigin", "*");
      document.body.appendChild(s);
    }
    window.addEventListener("bengalot:menu", apply);
    window.addEventListener("bengalot:float", apply);

    // Keep the open chat window compact: at most MAX_H tall, and never reaching up under the navbar.
    // Tawk sets its own fixed height (520px) whenever the window opens, so we re-apply after each change.
    // Phones are left alone — there Tawk opens full-screen by design.
    const fit = () => {
      const frame = document.querySelector<HTMLIFrameElement>("#max-widget iframe");
      if (!frame || window.innerWidth < 640) return;
      const navBottom = document.querySelector("header nav")?.getBoundingClientRect().bottom ?? 80;
      const bottomGap = window.innerHeight - frame.getBoundingClientRect().bottom;
      const room = window.innerHeight - bottomGap - navBottom - GAP_BELOW_NAV;
      const h = `${Math.max(MIN_H, Math.min(MAX_H, Math.floor(room)))}px`;
      if (frame.style.getPropertyValue("height") !== h) {
        frame.style.setProperty("height", h, "important");
        frame.style.setProperty("max-height", h, "important");
        frame.style.setProperty("min-height", h, "important");
      }
    };
    // Only Tawk's own elements are watched for style changes (watching the whole page would also fire
    // on every scroll frame, e.g. the navbar progress line). Until Tawk has built its window we just
    // watch for new elements being added (cheap), then switch to watching Tawk's container.
    let tawkRoot: Element | null = null;
    const styleWatcher = new MutationObserver(fit);
    const attach = () => {
      const root = document.querySelector("#max-widget")?.parentElement ?? null;
      if (!root || root === tawkRoot) return;
      tawkRoot = root;
      styleWatcher.disconnect();
      styleWatcher.observe(root, { subtree: true, attributes: true, attributeFilter: ["style"] });
      fit();
    };
    const domWatcher = new MutationObserver(() => {
      attach();
      if (tawkRoot) domWatcher.disconnect();
    });
    domWatcher.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", fit);
    attach();

    // hide the chat when leaving the public site (e.g. into the admin panel)
    return () => {
      window.removeEventListener("bengalot:menu", apply);
      window.removeEventListener("bengalot:float", apply);
      window.removeEventListener("resize", fit);
      domWatcher.disconnect();
      styleWatcher.disconnect();
      window.Tawk_API?.hideWidget?.();
    };
  }, [propertyId, widgetId]);
  return null;
}
