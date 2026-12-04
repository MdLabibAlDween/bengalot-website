"use client";

import { createContext, useContext, useMemo } from "react";
import { lhref, makeT, waUrl, type Flat, type Lang } from "@/lib/i18n";

const Ctx = createContext<{ lang: Lang; dict: Flat }>({ lang: "en", dict: {} });

export function I18nProvider({ lang, dict, children }: { lang: Lang; dict: Flat; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, dict }), [lang, dict]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const { lang, dict } = useContext(Ctx);
  return useMemo(() => {
    const t = makeT(dict, lang);
    return {
      lang,
      t,
      href: (p: string) => lhref(lang, p),
      wa: (text?: string) => waUrl(dict["settings.whatsapp"] ?? "", text),
    };
  }, [lang, dict]);
}
