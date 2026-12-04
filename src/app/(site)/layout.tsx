import type { Metadata } from "next";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { I18nProvider } from "@/components/site/i18n-provider";
import { CustomCursor } from "@/components/site/custom-cursor";
import { JsonLd, organizationLd } from "@/components/site/seo";
import { alternates, getI18n } from "@/lib/i18n-server";
import { CLIENT_PREFIXES } from "@/lib/site-data";
import { maybeRunJobs } from "@/lib/jobs";
import { config } from "@/lib/config";
import { TawkChat } from "@/components/site/tawk";
import { HeroWatch } from "@/components/site/hero-watch";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return {
    title: { default: t("meta.title"), template: `%s · ${lang === "bn" ? "বেঙ্গালট" : "Bengalot Software Agency"}` },
    description: t("meta.description"),
    keywords: t("meta.keywords"),
    alternates: alternates(lang, "/"),
    openGraph: {
      type: "website",
      siteName: "Bengalot Software Agency",
      locale: lang === "bn" ? "bn_BD" : "en_US",
      alternateLocale: lang === "bn" ? "en_US" : "bn_BD",
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true, "max-image-preview": "large" },
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { lang, dict } = await getI18n();
  maybeRunJobs();
  const tawkOn = Boolean(config("TAWK_PROPERTY_ID") && config("TAWK_WIDGET_ID"));
  const clientDict = Object.fromEntries(Object.entries(dict).filter(([k]) => CLIENT_PREFIXES.some((p) => k.startsWith(p))));
  return (
    <I18nProvider lang={lang} dict={clientDict}>
      <JsonLd data={organizationLd(dict, lang)} />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <HeroWatch />
      {/* The only floating button is the Tawk live chat — no floating WhatsApp icon (owner's decision).
          WhatsApp buttons inside the pages (hero, navbar, plans, footer…) stay. */}
      {tawkOn && <TawkChat propertyId={config("TAWK_PROPERTY_ID")} widgetId={config("TAWK_WIDGET_ID")} />}
      <CustomCursor />
    </I18nProvider>
  );
}
