"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { run } from "@/lib/db";
import { CONFIG_KEYS, setConfig, type ConfigKey } from "@/lib/config";

export type IntegrationState = { ok?: boolean; msg?: string; error?: string } | null;

const VALIDATE: Partial<Record<ConfigKey, (v: string) => string | null>> = {
  SMTP_PORT: (v) => (/^\d{2,5}$/.test(v) ? null : "SMTP port must be a number (465 or 587)."),
  SMTP_USER: (v) => (/^\S+@\S+\.\S+$/.test(v) ? null : "SMTP username must be the full email address."),
  ZINIPAY_API_URL: (v) => (/^https:\/\/\S+$/.test(v) ? null : "ZiniPay API URL must start with https://"),
  ZINIPAY_RATE_USD: (v) => (Number(v) > 0 ? null : "Exchange rates must be positive numbers."),
  ZINIPAY_RATE_EUR: (v) => (Number(v) > 0 ? null : "Exchange rates must be positive numbers."),
  ZINIPAY_RATE_GBP: (v) => (Number(v) > 0 ? null : "Exchange rates must be positive numbers."),
  TAWK_PROPERTY_ID: (v) => (/^[a-f0-9]{24}$/i.test(v) ? null : "Tawk property ID looks wrong (24 characters, from the Tawk embed code)."),
  TAWK_WIDGET_ID: (v) => (/^[a-z0-9]{6,20}$/i.test(v) ? null : "Tawk widget ID looks wrong (e.g. 1hq2abcde, from the Tawk embed code)."),
};

/** Saves one section. Secret fields left blank keep their current value; tick "clear" to remove. */
export async function saveIntegration(_: IntegrationState, fd: FormData): Promise<IntegrationState> {
  const me = await requireStaff(["admin"]);
  const keys = String(fd.get("keys") ?? "").split(",").filter((k): k is ConfigKey => k in CONFIG_KEYS);
  const changes: { k: ConfigKey; v: string | null }[] = [];
  for (const k of keys) {
    const raw = String(fd.get(k) ?? "").trim();
    if (fd.get(`clear_${k}`) === "on") { changes.push({ k, v: null }); continue; }
    if (CONFIG_KEYS[k].secret && raw === "") continue; // keep existing secret
    if (raw) {
      const err = VALIDATE[k]?.(raw);
      if (err) return { error: err };
    }
    changes.push({ k, v: raw || null });
  }
  for (const c of changes) setConfig(c.k, c.v, me.email);
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", me.email, `Updated integration settings: ${changes.map((c) => c.k).join(", ") || "no changes"}`);
  revalidatePath("/admin/integrations");
  revalidatePath("/", "layout");
  return { ok: true, msg: "Saved." };
}
