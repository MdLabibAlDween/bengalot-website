"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { get, run } from "@/lib/db";
import { requireClient } from "@/lib/auth";

export type ProfileState = { ok?: boolean; msg?: string; error?: string } | null;

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

/** Client updates their own name and company details. */
export async function updateProfile(_: ProfileState, fd: FormData): Promise<ProfileState> {
  const s = await requireClient();
  const name = clean(fd.get("name"), 120);
  const company = clean(fd.get("company"), 160);
  const phone = clean(fd.get("phone"), 60);
  const country = clean(fd.get("country"), 80);
  const address = clean(fd.get("address"), 300);
  if (name.length < 2) return { error: "Please enter your name." };
  if (!company) return { error: "Please enter your company or brand name." };
  if (phone && phone.replace(/\D/g, "").length < 7) return { error: "That phone number looks too short." };
  run("UPDATE users SET name = ? WHERE id = ?", name, s.userId);
  run("UPDATE clients SET contact_name = ?, company = ?, phone = ?, country = ?, address = ? WHERE id = ?", name, company, phone || null, country || null, address || null, s.clientId);
  revalidatePath("/portal", "layout");
  return { ok: true, msg: "Profile saved." };
}

/** Client changes their password (current password required). */
export async function changePassword(_: ProfileState, fd: FormData): Promise<ProfileState> {
  const s = await requireClient();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  const u = get<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", s.userId);
  if (!u || !bcrypt.compareSync(current, u.password_hash)) return { error: "Your current password is not correct." };
  if (next.length < 8) return { error: "The new password must be at least 8 characters." };
  if (next.length > 200) return { error: "That password is too long." };
  if (next !== confirm) return { error: "The two new passwords don't match." };
  if (next === current) return { error: "Choose a password different from your current one." };
  run("UPDATE users SET password_hash = ? WHERE id = ?", bcrypt.hashSync(next, 10), s.userId);
  return { ok: true, msg: "Password changed. Use it next time you sign in." };
}
