import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { all, run } from "./db";

/**
 * Integration settings editable from Admin → Integrations.
 * Value order: admin panel (database) → .env → default.
 * Secrets (passwords / API keys) are encrypted at rest with AES-256-GCM, keyed from SETTINGS_KEY
 * (or SESSION_SECRET). Keep that secret stable — changing it makes saved secrets unreadable.
 */
export const CONFIG_KEYS = {
  SMTP_HOST: { label: "SMTP host", secret: false, default: "smtp.purelymail.com" },
  SMTP_PORT: { label: "SMTP port", secret: false, default: "465" },
  SMTP_USER: { label: "SMTP username (full email)", secret: false, default: "" },
  SMTP_PASS: { label: "SMTP password", secret: true, default: "" },
  MAIL_FROM: { label: "From address", secret: false, default: "" },
  MAIL_REPLY_TO: { label: "Reply-to address", secret: false, default: "" },
  STAFF_NOTIFY_EMAIL: { label: "Staff alerts go to", secret: false, default: "" },
  ZINIPAY_API_KEY: { label: "ZiniPay API key", secret: true, default: "" },
  ZINIPAY_API_URL: { label: "ZiniPay API URL", secret: false, default: "https://api.zinipay.com" },
  ZINIPAY_RATE_USD: { label: "1 USD in BDT", secret: false, default: "122" },
  ZINIPAY_RATE_EUR: { label: "1 EUR in BDT", secret: false, default: "132" },
  ZINIPAY_RATE_GBP: { label: "1 GBP in BDT", secret: false, default: "155" },
  TAWK_PROPERTY_ID: { label: "Tawk.to property ID", secret: false, default: "6aebfecb3789a93c37820f19" },
  TAWK_WIDGET_ID: { label: "Tawk.to widget ID", secret: false, default: "1k6ktmjda" },
} as const;
export type ConfigKey = keyof typeof CONFIG_KEYS;

const DEV_SECRET = "dev-only-secret-change-me-in-production-please-32chars";
const SETTINGS_SECRET = process.env.SETTINGS_KEY || process.env.SESSION_SECRET || DEV_SECRET;
if (process.env.NODE_ENV === "production" && SETTINGS_SECRET.trim().length < 32) {
  throw new Error("SETTINGS_KEY or SESSION_SECRET must be a unique random value of at least 32 characters in production.");
}
const KEY = createHash("sha256").update(SETTINGS_SECRET).digest();

function encrypt(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", KEY, iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `v1:${iv.toString("base64")}:${c.getAuthTag().toString("base64")}:${enc.toString("base64")}`;
}
function decrypt(stored: string) {
  try {
    const [v, iv, tag, data] = stored.split(":");
    if (v !== "v1") return "";
    const d = createDecipheriv("aes-256-gcm", KEY, Buffer.from(iv, "base64"));
    d.setAuthTag(Buffer.from(tag, "base64"));
    return Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
  } catch {
    return ""; // wrong key or corrupted value
  }
}

declare global {
  var __bengalotConfig: Map<string, string> | undefined;
}
function load() {
  if (!globalThis.__bengalotConfig) {
    const m = new Map<string, string>();
    for (const r of all<{ key: string; value: string; secret: number }>("SELECT key, value, secret FROM app_settings")) {
      m.set(r.key, r.secret ? decrypt(r.value) : r.value);
    }
    globalThis.__bengalotConfig = m;
  }
  return globalThis.__bengalotConfig;
}

export function config(key: ConfigKey): string {
  const db = load().get(key);
  if (db) return db;
  return process.env[key] ?? CONFIG_KEYS[key].default;
}

/** Where a value currently comes from (for the admin page). */
export function configSource(key: ConfigKey): "admin" | "env" | "default" | "empty" {
  if (load().get(key)) return "admin";
  if (process.env[key]) return "env";
  return CONFIG_KEYS[key].default ? "default" : "empty";
}

export function setConfig(key: ConfigKey, value: string | null, by: string) {
  if (value === null || value === "") {
    run("DELETE FROM app_settings WHERE key = ?", key);
  } else {
    const secret = CONFIG_KEYS[key].secret;
    run(
      `INSERT INTO app_settings (key, value, secret, updated_by, updated_at) VALUES (?,?,?,?,datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, secret = excluded.secret, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
      key, secret ? encrypt(value) : value, secret ? 1 : 0, by,
    );
  }
  globalThis.__bengalotConfig = undefined; // reload on next read
}

export const mask = (v: string) => (v ? `${"•".repeat(Math.max(4, Math.min(12, v.length - 4)))}${v.slice(-4)}` : "");
