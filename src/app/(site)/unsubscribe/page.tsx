import type { Metadata } from "next";
import { CheckCircle2, MailX } from "lucide-react";
import { Container } from "@/components/ui";
import { get } from "@/lib/db";
import { getI18n } from "@/lib/i18n-server";
import { unsubscribe } from "../actions";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

/** Unsubscribing needs a click (not just opening the link), so email link-scanners can't unsubscribe people. */
export default async function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  const { t } = await getI18n();
  const sp = await searchParams;
  const token = String(sp.t ?? "");
  const sub = token ? get<{ email: string; status: string }>("SELECT email, status FROM subscribers WHERE token = ?", token) : undefined;
  const done = sub?.status === "unsubscribed";

  return (
    <Container className="flex min-h-[70vh] items-center justify-center pb-16 pt-32">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand/15 text-brand">
          {done ? <CheckCircle2 className="size-6" /> : <MailX className="size-6" />}
        </span>
        {!sub ? (
          <p className="mt-5 text-muted">{t("footer.unsubInvalid")}</p>
        ) : done ? (
          <h1 className="mt-5 text-2xl">{t("footer.unsubDone")}</h1>
        ) : (
          <>
            <h1 className="mt-5 text-2xl">{t("footer.unsubTitle")}</h1>
            <p className="mt-2 text-sm text-muted">{sub.email}</p>
            <p className="mt-4 text-sm leading-relaxed text-muted">{t("footer.unsubBody")}</p>
            <form action={unsubscribe} className="mt-6">
              <input type="hidden" name="t" value={token} />
              <button className="h-11 w-full rounded-full bg-ink px-5 text-sm font-medium text-bg transition hover:opacity-90">{t("footer.unsubButton")}</button>
            </form>
          </>
        )}
      </div>
    </Container>
  );
}
