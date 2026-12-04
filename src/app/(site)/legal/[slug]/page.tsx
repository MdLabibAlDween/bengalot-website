import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { alternates, getI18n } from "@/lib/i18n-server";

const docs = ["privacy", "terms", "refund"];

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!docs.includes(slug)) return {};
  const { t, lang } = await getI18n();
  return { title: t(`legal.${slug}Title`), alternates: alternates(lang, `/legal/${slug}`) };
}

export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params;
  if (!docs.includes(slug)) notFound();
  const { t } = await getI18n();
  return (
    <Container className="max-w-3xl pb-10 pt-36">
      <h1 className="text-4xl font-semibold tracking-tight">{t(`legal.${slug}Title`)}</h1>
      <p className="mt-2 text-sm text-muted">{t("legal.updated")}</p>
      <div className="mt-10 space-y-5 text-lg leading-relaxed text-muted">
        {t.list(`legal.${slug}`).map((p) => <p key={p}>{p}</p>)}
      </div>
    </Container>
  );
}
