"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { all, get, run, tx } from "@/lib/db";
import { deleteUpload, saveUpload } from "@/lib/uploads";
import { shareUrls, waNumber } from "@/lib/samples";

const s = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
const audit = (email: string, action: string) => run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", email, action);

export async function addSample(fd: FormData): Promise<{ id?: number; error?: string }> {
  const me = await requireStaff(["admin", "staff"]);
  const file = fd.get("file");
  const url = s(fd, "url", 500);
  const service = s(fd, "service", 60) || null;
  const note = s(fd, "note", 500) || null;
  let title = s(fd, "title", 120);
  let id: number;
  try {
    if (file instanceof File && file.size > 0) {
      const up = await saveUpload(file);
      title ||= file.name.replace(/\.\w+$/, "").slice(0, 120) || "Sample";
      id = Number(run("INSERT INTO samples (title, service, kind, file_path, mime, note) VALUES (?,?,?,?,?,?)", title, service, up.kind, up.fileName, up.mime, note).lastInsertRowid);
    } else if (/^https?:\/\/\S+$/i.test(url)) {
      title ||= new URL(url).hostname;
      id = Number(run("INSERT INTO samples (title, service, kind, url, note) VALUES (?,?,'link',?,?)", title, service, url, note).lastInsertRowid);
    } else {
      return { error: "Choose a PDF or image, or paste a link that starts with https://" };
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Upload failed." };
  }
  audit(me.email, `Added sample "${title}"`);
  revalidatePath("/admin/samples");
  return { id };
}

/** A sample already sent to a customer is only hidden from the library, so their link keeps working. */
export async function removeSample(id: number) {
  const me = await requireStaff(["admin", "staff"]);
  const f = get<{ title: string; file_path: string | null }>("SELECT title, file_path FROM samples WHERE id = ?", id);
  if (!f) return;
  if (get("SELECT 1 ok FROM sample_link_items WHERE sample_id = ?", id)) {
    run("UPDATE samples SET archived = 1 WHERE id = ?", id);
  } else {
    run("DELETE FROM samples WHERE id = ?", id);
    deleteUpload(f.file_path);
  }
  audit(me.email, `Removed sample "${f.title}" from the library`);
  revalidatePath("/admin/samples");
}

export async function createSampleLink(fd: FormData): Promise<{ url?: string; wa?: string; name?: string; error?: string }> {
  const me = await requireStaff(["admin", "staff"]);
  const name = s(fd, "name", 80);
  const phone = s(fd, "phone", 40) || null;
  const project = s(fd, "project", 120) || null;
  const message = s(fd, "message", 1000) || null;
  const lang = fd.get("lang") === "en" ? "en" as const : "bn" as const;
  const wanted = [...new Set(fd.getAll("sample").map(Number))].slice(0, 30);
  const known = new Set(all<{ id: number }>("SELECT id FROM samples WHERE archived = 0").map((r) => r.id));
  const ids = wanted.filter((i) => known.has(i));
  if (!ids.length) return { error: "Tick at least one sample to send." };
  if (!name) return { error: "Enter the customer's name." };
  if (phone && !/^\d{10,15}$/.test(waNumber(phone))) return { error: "Check the WhatsApp number. Use 01XXXXXXXXX, or the country code for other countries." };
  const token = randomBytes(18).toString("base64url");
  tx(() => {
    const id = Number(run("INSERT INTO sample_links (token, name, phone, project, message, lang) VALUES (?,?,?,?,?,?)", token, name, phone, project, message, lang).lastInsertRowid);
    ids.forEach((sid, i) => run("INSERT INTO sample_link_items (link_id, sample_id, sort) VALUES (?,?,?)", id, sid, i));
  });
  audit(me.email, `Created a samples link for ${name}`);
  revalidatePath("/admin/samples");
  return { ...(await shareUrls({ token, name, phone, project, lang })), name };
}

export async function markSeen(fd: FormData) {
  await requireStaff(["admin", "staff"]);
  run("UPDATE sample_links SET seen = 1 WHERE id = ?", Number(fd.get("id")));
  revalidatePath("/admin", "layout");
}

export async function deleteSampleLink(id: number) {
  const me = await requireStaff(["admin", "staff"]);
  const l = get<{ name: string }>("SELECT name FROM sample_links WHERE id = ?", id);
  if (!l) return;
  // hidden samples that only this link was still using can go too
  const orphans = all<{ id: number; file_path: string | null }>(
    "SELECT s.id, s.file_path FROM samples s JOIN sample_link_items i ON i.sample_id = s.id WHERE i.link_id = ? AND s.archived = 1 AND NOT EXISTS (SELECT 1 FROM sample_link_items o WHERE o.sample_id = s.id AND o.link_id != ?)",
    id, id,
  );
  tx(() => {
    run("DELETE FROM sample_links WHERE id = ?", id);
    orphans.forEach((o) => run("DELETE FROM samples WHERE id = ?", o.id));
  });
  orphans.forEach((o) => deleteUpload(o.file_path));
  audit(me.email, `Deleted the samples link for ${l.name}`);
  revalidatePath("/admin", "layout");
}
