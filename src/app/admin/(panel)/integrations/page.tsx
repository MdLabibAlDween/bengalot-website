import { CreditCard, Mail, MessageCircle } from "lucide-react";
import { PageHeader, Panel } from "@/components/app/shell";
import { requireStaff } from "@/lib/auth";
import { CONFIG_KEYS, config, configSource, mask, type ConfigKey } from "@/lib/config";
import { mailEnabled } from "@/lib/mailer";
import { zinipayEnabled } from "@/lib/zinipay";
import { siteOrigin } from "@/lib/origin";
import { TestEmailButton } from "../subscriptions/test-email";
import { SectionForm, type FieldDef } from "./section-form";

export const metadata = { title: "Integrations" };

const field = (key: ConfigKey, extra: Partial<FieldDef> = {}): FieldDef => {
  const v = config(key);
  const secret = CONFIG_KEYS[key].secret;
  return { key, label: CONFIG_KEYS[key].label, secret, value: secret ? "" : v, masked: secret ? mask(v) : "", source: configSource(key), ...extra };
};

const Status = ({ on, onText, offText }: { on: boolean; onText: string; offText: string }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${on ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"}`}>{on ? onText : offText}</span>
);

export default async function IntegrationsPage() {
  await requireStaff(["admin"]);
  const origin = await siteOrigin();
  const tawkOn = Boolean(config("TAWK_PROPERTY_ID") && config("TAWK_WIDGET_ID"));
  return (
    <>
      <PageHeader title="Integrations" desc="Email, payments and live chat credentials. Secrets are encrypted in the database and never shown again after saving. Values from .env are used when a field here is empty." />
      <div className="space-y-6">
        <Panel title="Email — Purelymail SMTP" action={<Status on={mailEnabled()} onText="Sending enabled" offText="Not configured — emails only logged" />}>
          <div className="flex items-start gap-3 border-b border-line px-5 py-3 text-sm text-muted">
            <Mail className="mt-0.5 size-4 shrink-0" />
            <p>Purelymail: host <code>smtp.purelymail.com</code>, port <code>465</code> (SSL) or <code>587</code>. Username is the full mailbox address. Use an app password if you created one in Purelymail.</p>
          </div>
          <SectionForm
            fields={[
              field("SMTP_HOST"),
              field("SMTP_PORT", { type: "number" }),
              field("SMTP_USER", { placeholder: "info@bengalot.com" }),
              field("SMTP_PASS", { placeholder: "Purelymail password / app password" }),
              field("MAIL_FROM", { placeholder: "Bengalot Software <info@bengalot.com>", help: "Must be an address on a domain you verified in Purelymail." }),
              field("MAIL_REPLY_TO", { placeholder: "support@bengalot.com", help: "Where client replies go." }),
              field("STAFF_NOTIFY_EMAIL", { placeholder: "info@bengalot.com", help: "New leads, design choices and approvals are sent here." }),
            ]}
          />
          <div className="border-t border-line p-5"><TestEmailButton /></div>
        </Panel>

        <Panel title="Payments — ZiniPay" action={<Status on={zinipayEnabled()} onText="Live payments" offText="Test mode (no real money)" />}>
          <div className="flex items-start gap-3 border-b border-line px-5 py-3 text-sm text-muted">
            <CreditCard className="mt-0.5 size-4 shrink-0" />
            <div>
              <p>Get the key in ZiniPay Dashboard → Brands → API Key. Without a key the portal runs in test mode.</p>
              <p className="mt-1">Webhook / return URLs are set automatically, e.g. <code className="break-all">{origin}/api/payments/zinipay/webhook</code></p>
            </div>
          </div>
          <SectionForm
            fields={[
              field("ZINIPAY_API_KEY", { placeholder: "ZiniPay API key" }),
              field("ZINIPAY_API_URL", { help: "Leave as default unless ZiniPay gives you a different host." }),
              field("ZINIPAY_RATE_USD", { type: "number", help: "Only used for invoices in foreign currency — ZiniPay charges in BDT." }),
              field("ZINIPAY_RATE_EUR", { type: "number" }),
              field("ZINIPAY_RATE_GBP", { type: "number" }),
            ]}
          />
        </Panel>

        <Panel title="Live chat — Tawk.to" action={<Status on={tawkOn} onText="Chat widget on" offText="Off" />}>
          <div className="flex items-start gap-3 border-b border-line px-5 py-3 text-sm text-muted">
            <MessageCircle className="mt-0.5 size-4 shrink-0" />
            <p>In Tawk.to → Administration → Chat Widget, copy the embed link <code className="break-all">https://embed.tawk.to/<b>PROPERTY_ID</b>/<b>WIDGET_ID</b></code>. The chat bubble sits bottom-right and the WhatsApp button moves above it.</p>
          </div>
          <SectionForm fields={[field("TAWK_PROPERTY_ID", { placeholder: "e.g. 64b1f0c2cc26a871b0281234" }), field("TAWK_WIDGET_ID", { placeholder: "e.g. 1h5abcd12" })]} />
        </Panel>
      </div>
    </>
  );
}
