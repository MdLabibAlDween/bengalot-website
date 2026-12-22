import "server-only";
import { all, get } from "@/lib/db";
import { siteOrigin } from "@/lib/origin";

export type Sample = { id: number; title: string; service: string | null; kind: "image" | "pdf" | "link"; url: string | null; note: string | null };
export type SampleLink = {
  id: number; token: string; name: string; phone: string | null; project: string | null; message: string | null; lang: "en" | "bn";
  chosen_id: number | null; wants_none: number; add_text: string | null; remove_text: string | null; decided_at: string | null; seen: number; created_at: string;
};

export const TOKEN = /^[\w-]{20,40}$/;
const COLS = "s.id, s.title, s.service, s.kind, s.url, s.note";

/** The library: everything that can be picked for a new link. */
export const librarySamples = () => all<Sample>(`SELECT ${COLS} FROM samples s WHERE s.archived = 0 ORDER BY s.id DESC`);
export const sampleLinks = () => all<SampleLink>("SELECT * FROM sample_links ORDER BY COALESCE(decided_at, created_at) DESC, id DESC LIMIT 200");
export const linkByToken = (token: string) => (TOKEN.test(token) ? get<SampleLink>("SELECT * FROM sample_links WHERE token = ?", token) : undefined);
export const linkSamples = (linkId: number) =>
  all<Sample>(`SELECT ${COLS} FROM sample_link_items i JOIN samples s ON s.id = i.sample_id WHERE i.link_id = ? ORDER BY i.sort`, linkId);

/** wa.me needs the country code: 017… → 88017…. */
export function waNumber(phone: string | null) {
  const n = (phone ?? "").replace(/\D/g, "").replace(/^00/, "");
  return /^01\d{9}$/.test(n) ? `88${n}` : n;
}

/** The customer's private page and a ready WhatsApp message. Without a number, WhatsApp asks which chat to use. */
export async function shareUrls(l: Pick<SampleLink, "token" | "name" | "phone" | "project" | "lang">) {
  const url = `${await siteOrigin()}${l.lang === "bn" ? "/bn" : ""}/samples/${l.token}`;
  const text =
    l.lang === "bn"
      ? `আসসালামু আলাইকুম ${l.name}! 👋\n${l.project ? `${l.project} এর জন্য ` : "আপনার জন্য "}আমাদের স্যাম্পলগুলো দেখুন:\n${url}\n\nযেটি পছন্দ হয় বেছে নিন, আর কী যোগ করতে চান বা কী চান না সেখানেই লিখে দিন। এটি সম্পূর্ণ ফ্রি 😊`
      : `Hi ${l.name}! 👋\nHere are our samples${l.project ? ` for ${l.project}` : ""}:\n${url}\n\nChoose the one you like, and write what you want added or left out. It's free 😊`;
  return { url, wa: `https://wa.me/${waNumber(l.phone)}?text=${encodeURIComponent(text)}` };
}
