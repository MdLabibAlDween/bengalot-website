"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { run } from "@/lib/db";
import { DEFAULTS } from "@/lib/i18n-server";

const norm = (s: string) => s.replace(/\r\n/g, "\n").trim();

/** Save every field of a group. Values equal to the built-in default are stored as "no override". */
export async function saveContent(_: { ok?: boolean; saved?: number; error?: string } | null, fd: FormData) {
  const me = await requireStaff(["admin", "staff"]);
  let saved = 0;
  for (const [name, raw] of fd.entries()) {
    const m = /^(en|bn)::(.+)$/.exec(name);
    if (!m || typeof raw !== "string") continue;
    const [, lang, key] = m as unknown as [string, "en" | "bn", string];
    if (!(key in DEFAULTS.en)) continue; // only known keys
    const value = norm(raw).slice(0, 5000);
    const def = norm(DEFAULTS[lang][key] ?? (lang === "bn" ? "" : DEFAULTS.en[key]));
    if (value === def || (lang === "bn" && value === "")) {
      saved += run("DELETE FROM site_content WHERE key = ? AND lang = ?", key, lang).changes ? 1 : 0;
    } else {
      run(
        `INSERT INTO site_content (key, lang, value, updated_by, updated_at) VALUES (?,?,?,?,datetime('now'))
         ON CONFLICT(key, lang) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
        key, lang, value, me.email,
      );
      saved++;
    }
  }
  if (saved) run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", me.email, `Edited site content (${String(fd.get("group") ?? "")})`);
  revalidatePath("/", "layout");
  return { ok: true, saved };
}

export async function resetField(fd: FormData) {
  const me = await requireStaff(["admin", "staff"]);
  const key = String(fd.get("key") ?? "");
  const lang = String(fd.get("lang") ?? "");
  run("DELETE FROM site_content WHERE key = ? AND lang = ?", key, lang);
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", me.email, `Reset ${lang}:${key} to default`);
  revalidatePath("/", "layout");
}
