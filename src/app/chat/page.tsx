import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { getI18n } from "@/lib/i18n-server";
import { waUrl } from "@/lib/i18n";
import { OpenWhatsApp } from "./open-whatsapp";

/**
 * Short link for ads and posts: /chat (or /bn/chat) opens our WhatsApp by itself.
 * /chat?for=digikit starts the chat with the Digikit message.
 * The button is the fallback for in-app browsers (Facebook, Instagram) that block opening other apps.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("chat.title"), description: t("chat.desc"), robots: { index: false } };
}

export default async function ChatPage({ searchParams }: PageProps<"/chat">) {
  const { t, href } = await getI18n();
  const digikit = (await searchParams).for === "digikit";
  const url = waUrl(t("settings.whatsapp"), t(digikit ? "wa.digikit" : "wa.default"));
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6 py-12 text-center">
      <OpenWhatsApp url={url} />
      <Logo className="h-10" />
      <h1 className="mt-10 text-3xl font-semibold tracking-tight text-balance">{t("chat.title")}</h1>
      <p className="mt-3 max-w-sm text-muted">{t("chat.desc")}</p>
      <a href={url} className="mt-8 inline-flex h-14 w-full max-w-xs items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-7 font-semibold text-[#04210f]">
        <WhatsAppIcon className="size-6" /> {t("common.openWa")}
      </a>
      <p className="mt-4 text-sm text-muted">+{t("settings.whatsapp")}</p>
      <p className="mt-10 max-w-sm text-sm text-muted">{t(digikit ? "digikit.card" : "footer.blurb")}</p>
      <Link href={href(digikit ? "/products/digikit" : "/")} className="mt-4 text-sm font-medium underline underline-offset-4">{t("chat.site")}</Link>
    </main>
  );
}
