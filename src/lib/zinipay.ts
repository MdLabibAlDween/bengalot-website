import "server-only";
import { config } from "./config";

/**
 * ZiniPay (Bangladesh) payment gateway client.
 *
 * API (from ZiniPay's official integration code):
 *   POST {host}/v1/payment/create  header `zini-api-key`
 *        body { amount (BDT, decimal), cus_name, cus_email, metadata, redirect_url, cancel_url, webhook_url }
 *        -> { status: true, message, payment_url }
 *   POST {host}/v1/payment/verify  header `zini-api-key`
 *        body { invoice_id } -> { status: "COMPLETED" | ..., amount, transaction_id, payment_method, sender_number, metadata }
 * The customer returns to redirect_url with `?invoice_id=...`.
 * ZiniPay charges in BDT only; non-BDT invoices are converted with ZINIPAY_RATE_<CUR>.
 */

const hosts = () => [...new Set([config("ZINIPAY_API_URL"), "https://api.zinipay.com", "https://api2.zinipay.com", "https://api3.zinipay.com"].filter(Boolean))];

export const zinipayEnabled = () => Boolean(config("ZINIPAY_API_KEY"));

export class ZiniPayError extends Error {}

async function call<T>(path: string, body: unknown): Promise<T> {
  const key = config("ZINIPAY_API_KEY");
  if (!key) throw new ZiniPayError("ZiniPay is not configured.");
  let lastErr: unknown;
  for (const host of hosts()) {
    try {
      const res = await fetch(`${host.replace(/\/$/, "")}/${path}`, {
        method: "POST",
        headers: { "zini-api-key": key, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as T & { message?: string };
      if (!res.ok) throw new ZiniPayError(data?.message || `ZiniPay error ${res.status}`);
      return data;
    } catch (e) {
      lastErr = e;
      // only fall through to the next host on network failures, not on API errors
      if (e instanceof ZiniPayError) throw e;
    }
  }
  throw new ZiniPayError(`Could not reach ZiniPay: ${lastErr instanceof Error ? lastErr.message : "network error"}`);
}

/** Convert an amount in minor units of `currency` to BDT taka (2 decimals). */
export function toBdt(cents: number, currency: string) {
  const rate = currency === "BDT" ? 1 : currency === "USD" || currency === "EUR" || currency === "GBP" ? Number(config(`ZINIPAY_RATE_${currency}`)) : NaN;
  if (!Number.isFinite(rate) || rate <= 0) throw new ZiniPayError(`No BDT exchange rate configured for ${currency}.`);
  return Math.round((cents / 100) * rate * 100) / 100;
}

export async function createPayment(input: {
  amountBdt: number;
  name: string;
  email: string;
  metadata: Record<string, string | number>;
  redirectUrl: string;
  cancelUrl: string;
  webhookUrl: string;
}) {
  const data = await call<{ status?: boolean; message?: string; payment_url?: string }>("v1/payment/create", {
    amount: input.amountBdt,
    cus_name: input.name || "Customer",
    cus_email: input.email,
    metadata: input.metadata,
    redirect_url: input.redirectUrl,
    cancel_url: input.cancelUrl,
    webhook_url: input.webhookUrl,
  });
  if (data.status !== true || !data.payment_url) throw new ZiniPayError(data.message || "ZiniPay did not return a payment link.");
  // The invoice id is the last path segment of payment_url; ZiniPay also sends it back as ?invoice_id= on return.
  const ziniInvoiceId = new URL(data.payment_url).pathname.split("/").filter(Boolean).pop() ?? "";
  return { paymentUrl: data.payment_url, ziniInvoiceId };
}

export type ZiniVerify = {
  status?: string;
  amount?: number | string;
  transaction_id?: string;
  payment_method?: string;
  sender_number?: string;
  metadata?: Record<string, unknown>;
  message?: string;
};

export async function verifyPayment(ziniInvoiceId: string) {
  return call<ZiniVerify>("v1/payment/verify", { invoice_id: ziniInvoiceId });
}
