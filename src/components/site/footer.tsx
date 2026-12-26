import Link from "next/link";
import { LifeBuoy, Mail, MapPin, Phone } from "lucide-react";
import { Container, Logo } from "@/components/ui";
import { services } from "@/lib/content";
import { getI18n } from "@/lib/i18n-server";
import { NewsletterForm } from "./newsletter-form";

// Social links come from Admin → Site content → Contact & settings; an icon only shows once its link is filled in.
const FacebookIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" /></svg>
);
const YouTubeIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z" /></svg>
);
const socialKeys = [
  { key: "facebook", label: "Facebook", Icon: FacebookIcon, hover: "hover:border-[#1877F2]/50 hover:text-[#1877F2]" },
  { key: "youtube", label: "YouTube", Icon: YouTubeIcon, hover: "hover:border-[#FF0000]/50 hover:text-[#FF0000]" },
];

export async function Footer() {
  const { t, href } = await getI18n();
  const social = socialKeys.map((x) => ({ ...x, href: t(`settings.${x.key}`).trim() })).filter((x) => /^https?:\/\//.test(x.href));
  const companyLinks: [string, string][] = [
    ["/about", t("nav.about")], ["/work", t("nav.work")], ["/process", t("nav.process")], ["/pricing", t("nav.pricing")],
    ["/blog", t("nav.blog")], ["/careers", t("nav.careers")], ["/contact", t("nav.contact")],
  ];
  return (
    <footer className="relative mt-24 border-t border-line">
      <Container className="grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{t("footer.blurb")}</p>
          <NewsletterForm placeholder={t("footer.newsletter")} button={t("footer.subscribe")} />
          {social.length > 0 && <div className="mt-6 flex gap-2">
            {social.map((s) => (
              <a key={s.label} href={s.href} aria-label={s.label} title={s.label} target="_blank" rel="noreferrer me" className={`grid size-10 place-items-center rounded-full border border-line text-muted transition ${s.hover}`}><s.Icon className="size-[18px]" /></a>
            ))}
          </div>}
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
          <div>
            <h3 className="text-sm font-medium">{t("nav.products")}</h3>
            <ul className="mb-8 mt-4 text-sm text-muted">
              <li><Link href={href("/products/digikit")} className="hover:text-ink">{t("digikit.name")}</Link></li>
            </ul>
            <h3 className="text-sm font-medium">{t("footer.services")}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {services.map((s) => <li key={s.slug}><Link href={href(`/services/${s.slug}`)} className="hover:text-ink">{t(`svc.${s.slug}.short`)}</Link></li>)}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium">{t("footer.company")}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              {companyLinks.map(([h, l]) => <li key={h}><Link href={href(h)} className="hover:text-ink">{l}</Link></li>)}
              <li><Link href="/login" className="hover:text-ink">{t("footer.portal")}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium">{t("footer.contact")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li className="flex items-center gap-2"><Mail className="size-4 shrink-0" /> <a href={`mailto:${t("settings.email")}`} className="break-all hover:text-ink">{t("settings.email")}</a></li>
              <li className="flex items-start gap-2"><LifeBuoy className="mt-0.5 size-4 shrink-0" /> <span><a href={`mailto:${t("settings.supportEmail")}`} className="break-all hover:text-ink">{t("settings.supportEmail")}</a><span className="block text-xs">{t("contact.support")}</span></span></li>
              <li className="flex items-center gap-2"><Phone className="size-4 shrink-0" /> {t("settings.phone")}</li>
              <li className="flex items-center gap-2"><MapPin className="size-4 shrink-0" /> {t("settings.address")}</li>
            </ul>
          </div>
        </div>
      </Container>
      <div className="border-t border-line">
        {/* right/bottom padding keeps the links clear of the floating WhatsApp / chat buttons */}
        <Container className="flex flex-col items-center justify-between gap-3 pb-28 pt-6 text-center text-xs text-muted sm:flex-row sm:py-6 sm:pr-28 sm:text-left lg:pr-28">
          <p>© {new Date().getFullYear()} Bengalot Software Agency. {t("footer.rights")}</p>
          <div className="flex gap-5">
            <Link href={href("/legal/privacy")} className="hover:text-ink">{t("footer.privacy")}</Link>
            <Link href={href("/legal/terms")} className="hover:text-ink">{t("footer.terms")}</Link>
            <Link href={href("/legal/refund")} className="hover:text-ink">{t("footer.refund")}</Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}
