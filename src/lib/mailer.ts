import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { get, run } from "./db";
import { config } from "./config";

/**
 * Outgoing email via SMTP (configured for Purelymail by default).
 *   SMTP_HOST=smtp.purelymail.com  SMTP_PORT=465 (SSL) or 587 (STARTTLS)
 *   SMTP_USER=you@yourdomain.com   SMTP_PASS=<Purelymail password or app password>
 *   MAIL_FROM="Bengalot Software <hello@yourdomain.com>"
 * Without SMTP_USER/SMTP_PASS emails are not sent, only logged (Admin → Team & Access → Email log).
 */
let transporter: Transporter | null = null;
let transporterSig = "";

export const mailEnabled = () => Boolean(config("SMTP_USER") && config("SMTP_PASS"));

function getTransport() {
  const host = config("SMTP_HOST"), port = Number(config("SMTP_PORT") || 465), user = config("SMTP_USER"), pass = config("SMTP_PASS");
  const sig = `${host}|${port}|${user}|${pass}`;
  if (!transporter || sig !== transporterSig) {
    transporterSig = sig;
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // 465 = SSL, 587 = STARTTLS
      auth: { user, pass },
      connectionTimeout: 15_000,
    });
  }
  return transporter;
}

export type Mail = { to: string; subject: string; html: string; text: string; dedupeKey?: string; replyTo?: string };

/**
 * Sends an email once. `dedupeKey` makes repeated calls (e.g. the daily reminder job) safe:
 * the same key is never emailed twice.
 */
export async function sendMail(m: Mail): Promise<"sent" | "skipped" | "logged" | "failed"> {
  if (!m.to || !/^\S+@\S+\.\S+$/.test(m.to)) return "skipped";
  if (m.dedupeKey && get("SELECT id FROM email_log WHERE dedupe_key = ? AND status IN ('sent','logged')", m.dedupeKey)) return "skipped";
  const log = (status: string, error?: string) =>
    run(
      `INSERT INTO email_log (dedupe_key, to_email, subject, status, error) VALUES (?,?,?,?,?)
       ON CONFLICT(dedupe_key) DO UPDATE SET status = excluded.status, error = excluded.error, created_at = datetime('now')`,
      m.dedupeKey ?? null, m.to, m.subject, status, error ?? null,
    );
  if (!mailEnabled()) {
    log("logged", "SMTP not configured");
    return "logged";
  }
  try {
    await getTransport().sendMail({
      from: config("MAIL_FROM") || config("SMTP_USER"),
      to: m.to,
      replyTo: m.replyTo ?? (config("MAIL_REPLY_TO") || undefined),
      subject: m.subject,
      text: m.text,
      html: m.html,
    });
    log("sent");
    return "sent";
  } catch (e) {
    log("failed", e instanceof Error ? e.message.slice(0, 300) : "error");
    return "failed";
  }
}

export async function verifySmtp() {
  if (!mailEnabled()) return { ok: false, error: "SMTP username / password not set (Admin → Integrations)" };
  try {
    await getTransport().verify();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "SMTP error" };
  }
}
