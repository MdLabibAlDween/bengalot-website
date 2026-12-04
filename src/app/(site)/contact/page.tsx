import type { Metadata } from "next";
import { Clock, Landmark, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/site/contact-form";
import { WhatsAppMock } from "@/components/site/mockups";
import { WhatsAppButton, WhatsAppIcon } from "@/components/site/whatsapp";
import { PageHero, Section } from "@/components/site/sections";
import { alternates, getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getI18n();
  return { title: t("contact.eyebrow"), description: t("contact.desc"), alternates: alternates(lang, "/contact") };
}

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const { t } = await getI18n();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return (
    <>
      <PageHero eyebrow={t("contact.eyebrow")} title={<>{t("contact.titleA")} <span className="text-gradient">{t("contact.titleB")}</span></>} desc={t("contact.desc")} />
      <Section className="!mt-0">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-8">
            <ContactForm service={one(sp.service)} budget={one(sp.budget)} message={one(sp.message)} />
          </div>
          <aside className="order-1 space-y-4 lg:order-2 lg:col-span-4">
            <div className="relative overflow-hidden rounded-[1.25rem] border border-[#25D366]/30 bg-gradient-to-b from-[#25D366]/10 to-surface p-6">
              <div className="absolute -right-10 -top-10 size-40 rounded-full bg-[#25D366]/20 blur-3xl" />
              <div className="relative">
                <span className="grid size-11 place-items-center rounded-xl bg-[#25D366]/15 text-[#25D366]"><WhatsAppIcon className="size-6" /></span>
                <h2 className="mt-4 text-xl font-semibold">{t("contact.waTitle")}</h2>
                <p className="mt-1 text-sm text-muted">{t("contact.waDesc")}</p>
                <p className="mt-4 font-mono text-sm">+{t("settings.whatsapp")}</p>
                <WhatsAppButton className="mt-4 w-full" text={t("wa.quoteProject")} label={t("common.openWa")} />
                <div className="mt-6 hidden justify-center lg:flex" aria-hidden><WhatsAppMock compact /></div>
              </div>
            </div>
            {[
              { icon: Mail, title: t("contact.email"), value: t("settings.email"), href: `mailto:${t("settings.email")}` },
              { icon: Landmark, title: t("contact.support"), value: t("settings.supportEmail"), href: `mailto:${t("settings.supportEmail")}`, note: t("common.intlPay", { email: t("settings.supportEmail") }) },
              { icon: Clock, title: t("contact.hours"), value: t("settings.hours") },
              { icon: MapPin, title: t("contact.office"), value: t("settings.address") },
            ].map((c) => (
              <div key={c.title} className="card flex items-center gap-4 p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line text-brand"><c.icon className="size-4.5" /></span>
                <div>
                  <p className="text-xs text-muted">{c.title}</p>
                  {c.href ? <a href={c.href} className="font-medium hover:text-brand">{c.value}</a> : <p className="font-medium">{c.value}</p>}
                  {"note" in c && c.note && <p className="mt-1 text-xs text-muted">{c.note}</p>}
                </div>
              </div>
            ))}
          </aside>
        </div>
      </Section>
    </>
  );
}
