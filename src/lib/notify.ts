import "server-only";
import { all, get } from "./db";
import { sendMail } from "./mailer";
import { getInvoice } from "./invoices";
import { clientCode, money, date } from "./format";
import { agencySettings } from "./i18n-server";
import { config } from "./config";

const ORIGIN = () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Tone = "info" | "success" | "warning" | "danger";
const toneColor: Record<Tone, string> = { info: "#5b47f5", success: "#0b9e88", warning: "#d97706", danger: "#dc2626" };

/** Branded, email-client-safe HTML (tables + inline styles). */
function layout(o: { heading: string; lines: string[]; cta?: { label: string; url: string }; tone?: Tone; footnote?: string }) {
  const s = agencySettings();
  const color = toneColor[o.tone ?? "info"];
  const body = o.lines.map((l) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#3a4252">${l}</p>`).join("");
  const html = `<!doctype html><html><body style="margin:0;background:#f4f5f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f9;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e6e8ef">
<tr><td style="padding:24px 28px;border-bottom:1px solid #eef0f5"><img src="${ORIGIN()}/brand/wordmark-dark.svg" alt="Bengalot" height="30" style="display:block;height:30px"></td></tr>
<tr><td style="height:4px;background:${color}"></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:21px;line-height:1.3;color:#0b0d14">${o.heading}</h1>
${body}
${o.cta ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 6px"><tr><td style="border-radius:999px;background:#0b0d14"><a href="${o.cta.url}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none">${o.cta.label}</a></td></tr></table>` : ""}
${o.footnote ? `<p style="margin:18px 0 0;font-size:13px;color:#7a8394">${o.footnote}</p>` : ""}
</td></tr>
<tr><td style="padding:18px 28px;background:#fafbfd;border-top:1px solid #eef0f5;font-size:12px;line-height:1.6;color:#7a8394">
Bengalot Software Agency · ${esc(s.address)}<br>International bank transfers: ${esc(s.supportEmail)}<br>Questions? Reply to this email or WhatsApp <a href="${s.wa()}" style="color:#5b47f5">+${esc(s.whatsapp)}</a>
</td></tr></table></td></tr></table></body></html>`;
  const text = [o.heading, "", ...o.lines.map((l) => l.replace(/<[^>]+>/g, "")), o.cta ? `\n${o.cta.label}: ${o.cta.url}` : "", o.footnote ? `\n${o.footnote}` : "", "\n— Bengalot Software Agency"].join("\n");
  return { html, text };
}

function clientContact(clientId: number) {
  const c = get<{ email: string; contact_name: string }>("SELECT email, contact_name FROM clients WHERE id = ?", clientId);
  const login = get<{ email: string }>("SELECT email FROM users WHERE client_id = ? ORDER BY id LIMIT 1", clientId);
  return c ? { email: login?.email ?? c.email, hasLogin: !!login, first: c.contact_name.split(" ")[0] } : null;
}

async function toClient(clientId: number, subject: string, o: Parameters<typeof layout>[0], dedupeKey?: string) {
  const c = clientContact(clientId);
  if (!c) return "skipped";
  // no login yet → a portal link would be a dead end, so point to WhatsApp instead
  const portalLink = !c.hasLogin && o.cta?.url.startsWith(`${ORIGIN()}/portal`);
  const { html, text } = layout(portalLink ? { ...o, cta: { label: "Message us on WhatsApp", url: agencySettings().wa(`Hi Bengalot, about: ${subject}`) } } : o);
  return sendMail({ to: c.email, subject, html, text, dedupeKey });
}

/** Internal alert to the agency inbox (STAFF_NOTIFY_EMAIL, or the site's contact email). */
export async function notifyStaff(subject: string, message: string, path?: string) {
  const to = config("STAFF_NOTIFY_EMAIL") || agencySettings().email;
  const { html, text } = layout({ heading: esc(subject), lines: message.split("\n\n").map((p) => esc(p).replace(/\n/g, "<br>")), cta: path ? { label: "Open in admin", url: `${ORIGIN()}${path}` } : undefined });
  return sendMail({ to, subject: `[Bengalot] ${subject}`, html, text });
}

/* ---------------- client events ---------------- */

export async function emailDesignsReady(projectId: number) {
  const p = get<{ client_id: number; name: string; proposal_token: string | null }>("SELECT client_id, name, proposal_token FROM projects WHERE id = ?", projectId);
  if (!p?.proposal_token) return;
  const first = clientContact(p.client_id)?.first ?? "";
  return toClient(p.client_id, `Your free designs for ${p.name} are ready`, {
    heading: `Hi ${esc(first)}, your free designs are ready 🎨`,
    lines: [`We've prepared design samples for <b>${esc(p.name)}</b>. Have a look, pick the one you like and tell us what you'd like changed.`, "No payment is needed at this stage."],
    cta: { label: "View my designs", url: `${ORIGIN()}/proposal/${p.proposal_token}` },
  }, `designs-${projectId}-${p.proposal_token}`);
}

export async function emailInvoice(invoiceId: number) {
  const inv = getInvoice(invoiceId);
  if (!inv || inv.status === "draft" || inv.status === "void") return;
  const amount = money(inv.balance, inv.currency);
  const what =
    inv.kind === "advance" ? `the advance payment to start building <b>${esc(inv.project_name ?? "your project")}</b>` :
    inv.kind === "final" ? `the bill for <b>${esc(inv.project_name ?? "your project")}</b> — pay it to receive your project` :
    inv.kind === "subscription" ? `your monthly hosting + maintenance package${inv.period ? ` (${esc(inv.period)})` : ""}` :
    "your invoice";
  return toClient(inv.client_id, `Invoice ${inv.number} — ${amount} due ${date(inv.due_date)}`, {
    heading: `New invoice: ${inv.number}`,
    lines: [`This is ${what}.`, `<b>Amount due: ${amount}</b><br>Due date: ${date(inv.due_date)}`, clientContact(inv.client_id)?.hasLogin ? "Pay securely online with ZiniPay — bKash, Nagad, Rocket or card." : "Pay by bKash, Nagad, Rocket or bank transfer, then send us the transaction ID on WhatsApp."],
    cta: { label: "View & pay invoice", url: `${ORIGIN()}/portal/invoices/${inv.id}` },
  }, `invoice-${inv.id}`);
}

export async function emailPaymentReceived(invoiceId: number, amountCents: number) {
  const inv = getInvoice(invoiceId);
  if (!inv) return;
  return toClient(inv.client_id, `Payment received — ${inv.number}`, {
    heading: "Payment received — thank you! ✅",
    lines: [`We received <b>${money(amountCents, inv.currency)}</b> for invoice ${inv.number}.`, inv.balance > 0 ? `Remaining balance: ${money(inv.balance, inv.currency)}.` : "This invoice is now fully paid."],
    cta: { label: "Download receipt", url: `${ORIGIN()}/portal/invoices/${inv.id}` },
    tone: "success",
  }, `paid-${inv.id}-${inv.paid}`);
}

export async function emailStage(projectId: number, stage: string) {
  const p = get<{ client_id: number; name: string; preview_url: string | null; proof_video_url: string | null }>("SELECT client_id, name, preview_url, proof_video_url FROM projects WHERE id = ?", projectId);
  if (!p) return;
  const portal = `${ORIGIN()}/portal/projects`;
  const n = `<b>${esc(p.name)}</b>`;
  const msgs: Record<string, Parameters<typeof layout>[0] & { subject: string }> = {
    building: { subject: `We've started building ${p.name}`, heading: "Your project is underway 🚀", lines: [`We've started building ${n}. There's nothing to pay now: you pay after we send a tutorial video of the finished software.`, "You can follow progress and milestones in your client portal."], cta: { label: "Open client portal", url: portal } },
    preview: { subject: `${p.name} is ready: watch the tutorial video`, heading: "Your software is ready 🎬", lines: [`We've finished building ${n}. This tutorial video shows it working and how to use it.`, ...(p.preview_url ? [`You can also try it yourself: <a href="${esc(p.preview_url)}">${esc(p.preview_url)}</a>`] : []), "After you've watched it, you can pay the bill in your client portal and we'll hand the project over."], cta: { label: p.proof_video_url ? "Watch the video" : "Open client portal", url: p.proof_video_url ?? portal } },
    delivered: { subject: `${p.name} is delivered 🎉`, heading: "Your project is delivered 🎉", lines: [`Thank you! ${n} is fully paid and handed over.`, "Want us to keep it hosted, secure and up to date? Ask us about our monthly hosting + maintenance package."], cta: { label: "Open client portal", url: `${ORIGIN()}/portal` }, tone: "success" },
  };
  const m = msgs[stage];
  if (!m) return;
  return toClient(p.client_id, m.subject, m, `stage-${projectId}-${stage}`);
}

/** A team reply on a support ticket → the client, with a link straight to the conversation. */
export async function emailTicketMessage(ticketId: number, body: string) {
  const t = get<{ client_id: number; subject: string; status: string }>("SELECT client_id, subject, status FROM tickets WHERE id = ?", ticketId);
  if (!t) return;
  return toClient(t.client_id, `Re: ${t.subject} [#${ticketId}]`, {
    heading: `New reply on your request #${ticketId}`,
    lines: [`<b>${esc(t.subject)}</b> — status: ${esc(t.status.replace("_", " "))}`, esc(body).split("\n").join("<br>"), "Reply in your client portal to continue the conversation."],
    cta: { label: "Open the conversation", url: `${ORIGIN()}/portal/support/${ticketId}` },
  });
}

export async function emailPortalReady(clientId: number, loginEmail: string) {
  return toClient(clientId, "Your Bengalot support login is ready", {
    heading: "Your support login is ready",
    lines: [`Sign in with your client ID <b>${clientCode(clientId)}</b> or <b>${esc(loginEmail)}</b>. We've sent your password on WhatsApp.`, "There you can open support tickets, chat with our team, and see and pay your monthly bills."],
    cta: { label: "Sign in", url: `${ORIGIN()}/login` },
  }, `portal-${clientId}-${loginEmail}`);
}

/* ---------------- newsletter ---------------- */

export async function emailNewsletterWelcome(email: string, lang: "en" | "bn", token: string) {
  const bn = lang === "bn";
  const unsub = `${ORIGIN()}/unsubscribe?t=${encodeURIComponent(token)}`;
  const { html, text } = layout({
    heading: bn ? "সাবস্ক্রাইব করার জন্য ধন্যবাদ!" : "Thanks for subscribing!",
    lines: bn
      ? ["মাঝে মাঝে আমরা নতুন কাজ, অফার ও উপকারী টিপস পাঠাব — স্প্যাম নয়।", "নতুন প্রজেক্ট নিয়ে কথা বলতে চাইলে যেকোনো সময় হোয়াটসঅ্যাপে মেসেজ দিন।"]
      : ["Now and then we'll send new work, offers and useful tips — never spam.", "Want to talk about a project? Message us on WhatsApp any time."],
    cta: { label: bn ? "ওয়েবসাইট দেখুন" : "Visit our website", url: `${ORIGIN()}${bn ? "/bn" : "/"}` },
    footnote: `${bn ? "আর ইমেইল চান না?" : "Don't want these emails?"} <a href="${unsub}" style="color:#5b47f5">${bn ? "আনসাবস্ক্রাইব" : "Unsubscribe"}</a> · ${unsub}`,
  });
  return sendMail({
    to: email,
    subject: bn ? "বেঙ্গালট নিউজলেটারে স্বাগতম" : "Welcome to the Bengalot newsletter",
    html,
    text: text.replace(/<[^>]+>/g, ""),
    dedupeKey: `newsletter-welcome-${email.toLowerCase()}`,
  });
}

/* ---------------- monthly plan reminders ---------------- */

/** Reminder emails for hosting plans: upcoming renewal, due today, overdue and final notice. */
export async function sendSubscriptionReminders() {
  const today = new Date().toISOString().slice(0, 10);
  const inDays = (n: number) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  let sent = 0;

  // 1) 5 days before the next bill: "your month is ending"
  const upcoming = all<{ id: number; client_id: number; name: string; amount_cents: number; currency: string; next_bill_date: string }>(
    "SELECT * FROM subscriptions WHERE status = 'active' AND next_bill_date > ? AND next_bill_date <= ?", today, inDays(5),
  );
  for (const s of upcoming) {
    const r = await toClient(s.client_id, `Your plan renews on ${date(s.next_bill_date)}`, {
      heading: "Your hosting + maintenance month is ending soon",
      lines: [`Your <b>${esc(s.name)}</b> renews on <b>${date(s.next_bill_date)}</b> for <b>${money(s.amount_cents, s.currency)}</b>.`, "We'll email the invoice on that day. Please pay on time to keep your website online, secure and backed up."],
      cta: { label: "Open client portal", url: `${ORIGIN()}/portal/invoices` },
      tone: "info",
    }, `sub-upcoming-${s.id}-${s.next_bill_date}`);
    if (r === "sent" || r === "logged") sent++;
  }

  // 2) unpaid monthly invoices: due today / overdue / final notice
  const unpaid = all<{ id: number }>(
    "SELECT id FROM invoices WHERE kind = 'subscription' AND status IN ('sent','partial') AND due_date <= ?", today,
  );
  for (const { id } of unpaid) {
    const inv = getInvoice(id);
    if (!inv || inv.balance <= 0) continue;
    const daysLate = Math.floor((Date.parse(today) - Date.parse(inv.due_date)) / 864e5);
    const stage = daysLate >= 7 ? "final" : daysLate >= 1 ? "overdue" : "due";
    const suspendOn = date(new Date(Date.parse(inv.due_date) + 10 * 864e5).toISOString().slice(0, 10));
    const tpl = {
      due: { subject: `Payment due today — ${inv.number}`, tone: "warning" as Tone, heading: "Your hosting + maintenance payment is due today", lines: [`Invoice <b>${inv.number}</b> for <b>${money(inv.balance, inv.currency)}</b> is due today.`, "Please pay to keep your website running without interruption."] },
      overdue: { subject: `⚠️ Overdue: your website may go offline — ${inv.number}`, tone: "warning" as Tone, heading: "Your payment is overdue — your website may go offline", lines: [`We haven't received payment for <b>${inv.number}</b> (${money(inv.balance, inv.currency)}), due ${date(inv.due_date)}.`, `<b>If it isn't paid, your website may be suspended on ${suspendOn}.</b> Please pay now to keep it online.`] },
      final: { subject: `🚨 Final notice: website suspension on ${suspendOn}`, tone: "danger" as Tone, heading: "Final notice — your website will go down", lines: [`Invoice <b>${inv.number}</b> (${money(inv.balance, inv.currency)}) is ${daysLate} days overdue.`, `<b>Your website, hosting and maintenance will be suspended on ${suspendOn}</b> unless the invoice is paid.`, "Already paid? Reply to this email and we'll check right away."] },
    }[stage];
    const r = await toClient(inv.client_id, tpl.subject, { ...tpl, cta: { label: "Pay now with ZiniPay", url: `${ORIGIN()}/portal/invoices/${inv.id}` } }, `sub-${stage}-${inv.id}`);
    if (r === "sent" || r === "logged") sent++;
    if (stage === "final") await notifyStaff(`Final notice sent: ${inv.number}`, `${inv.company} — ${money(inv.balance, inv.currency)} is ${daysLate} days overdue. Suspension date in the email: ${suspendOn}.`, `/admin/invoices/${inv.id}`);
  }

  // 3) project invoices overdue by 3+ days: one friendly reminder
  const projOverdue = all<{ id: number }>("SELECT id FROM invoices WHERE kind IN ('advance','final','other') AND status IN ('sent','partial') AND due_date <= ?", inDays(-3));
  for (const { id } of projOverdue) {
    const inv = getInvoice(id);
    if (!inv || inv.balance <= 0) continue;
    const r = await toClient(inv.client_id, `Reminder: invoice ${inv.number} is overdue`, {
      heading: "Friendly payment reminder",
      lines: [`Invoice <b>${inv.number}</b> for <b>${money(inv.balance, inv.currency)}</b> was due on ${date(inv.due_date)}.`],
      cta: { label: "View & pay invoice", url: `${ORIGIN()}/portal/invoices/${inv.id}` },
      tone: "warning",
    }, `overdue-${inv.id}`);
    if (r === "sent" || r === "logged") sent++;
  }
  return sent;
}
