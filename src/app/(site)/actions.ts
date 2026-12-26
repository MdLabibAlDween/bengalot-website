"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { get, run } from "@/lib/db";
import { getDict } from "@/lib/i18n-server";
import { makeT } from "@/lib/i18n";
import { emailNewsletterWelcome, notifyStaff } from "@/lib/notify";
import { waTo } from "@/lib/whatsapp";

export type LeadState = { ok: boolean; error?: string; ref?: string; waText?: string } | null;

const clean = (v: FormDataEntryValue | null, max = 2000) => String(v ?? "").trim().slice(0, max);

export async function submitLead(_: LeadState, fd: FormData): Promise<LeadState> {
  const lang = clean(fd.get("lang"), 2) === "bn" ? "bn" : "en";
  const t = makeT(getDict(lang), lang);
  // honeypot
  if (clean(fd.get("website"))) return { ok: true };
  const name = clean(fd.get("name"), 120);
  const email = clean(fd.get("email"), 160);
  const phone = clean(fd.get("phone"), 60);
  const message = clean(fd.get("message"), 5000);
  const preferred = clean(fd.get("preferred_contact"), 20) === "email" ? "email" : "whatsapp";
  if (!name) return { ok: false, error: t("contact.errName") };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: t("contact.errEmail") };
  if (preferred === "whatsapp" && phone.replace(/\D/g, "").length < 8) return { ok: false, error: t("contact.errPhone") };
  if (message.length < 10) return { ok: false, error: t("contact.errMessage") };
  const service = clean(fd.get("service"), 60) || null;
  const budget = clean(fd.get("budget"), 60) || null;
  const timeline = clean(fd.get("timeline"), 60) || null;
  const id = Number(
    run(
      "INSERT INTO leads (name, email, company, phone, service, budget, timeline, message, source, preferred_contact) VALUES (?,?,?,?,?,?,?,?,?,?)",
      name, email, clean(fd.get("company"), 160) || null, phone || null, service, budget, timeline, message, lang === "bn" ? "website (BN)" : "website", preferred,
    ).lastInsertRowid,
  );
  const ref = `BSA-L${String(id).padStart(4, "0")}`;
  await notifyStaff(`New enquiry ${ref}: ${name}`, `${service ? `Service: ${service}\n` : ""}${budget ? `Budget: ${budget}\n` : ""}WhatsApp: ${phone || "—"} · Email: ${email}\n\n${message}${waTo(phone) ? `\n\nReply on WhatsApp: ${waTo(phone)}` : ""}`);
  const waText = [
    t("contact.waBrief", { ref }),
    `${t("contact.waName")}: ${name}`,
    service ? `${t("contact.interest")}: ${service === "digikit" ? t("digikit.name") : t(`svc.${service}.short`)}` : null,
    budget ? `${t("contact.waBudget")}: ${budget}` : null,
    timeline ? `${t("contact.timeline")}: ${timeline}` : null,
    message.slice(0, 300),
  ]
    .filter(Boolean)
    .join("\n");
  return { ok: true, ref, waText };
}

export type SubscribeState = { ok: boolean; msg: string } | null;

// simple in-memory flood guard: max 5 sign-ups per IP per hour
const subHits = new Map<string, number[]>();

export async function subscribe(_: SubscribeState, fd: FormData): Promise<SubscribeState> {
  const lang = clean(fd.get("lang"), 2) === "bn" ? "bn" : "en";
  const t = makeT(getDict(lang), lang);
  if (clean(fd.get("website"))) return { ok: true, msg: t("footer.subscribed") }; // honeypot (bots)
  const email = clean(fd.get("email"), 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, msg: t("footer.subscribeInvalid") };

  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const hits = (subHits.get(ip) ?? []).filter((x) => now - x < 3_600_000);
  if (hits.length >= 5) return { ok: false, msg: t("footer.subscribeLimit") };
  subHits.set(ip, [...hits, now]);

  const existing = get<{ status: string; token: string }>("SELECT status, token FROM subscribers WHERE email = ?", email);
  if (existing?.status === "active") return { ok: true, msg: t("footer.subscribed") };
  const token = existing?.token ?? randomBytes(18).toString("base64url");
  if (existing) run("UPDATE subscribers SET status = 'active', unsubscribed_at = NULL, lang = ? WHERE email = ?", lang, email);
  else run("INSERT INTO subscribers (email, lang, token) VALUES (?,?,?)", email, lang, token);
  await emailNewsletterWelcome(email, lang, token);
  return { ok: true, msg: t("footer.subscribed") };
}

export async function unsubscribe(fd: FormData) {
  const token = clean(fd.get("t"), 80);
  if (token) run("UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = datetime('now') WHERE token = ?", token);
  redirect(`/unsubscribe?t=${encodeURIComponent(token)}&done=1`);
}
