"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { get, run } from "@/lib/db";
import { CLIENT_LOGIN, STAFF_LOGIN, createSession, deleteSession, getSession, type Role } from "@/lib/auth";
import { parseClientCode } from "@/lib/format";

type U = { id: number; name: string; email: string; password_hash: string; role: Role; client_id: number | null };
export type LoginState = { error?: string } | null;

// simple in-memory brute-force guard: 8 failed attempts per email per 15 minutes
const failures = new Map<string, { n: number; until: number }>();

async function attempt(area: "staff" | "client", fd: FormData): Promise<LoginState> {
  const typed = String(fd.get("email") ?? "").trim().toLowerCase();
  // clients can type their client ID (BSA-C0007) instead of the email
  const code = area === "client" ? parseClientCode(typed) : null;
  const email = (code ? get<{ email: string }>("SELECT email FROM users WHERE client_id = ? AND role = 'client' ORDER BY id LIMIT 1", code)?.email.toLowerCase() : null) ?? (code ? `client-${code}` : typed);
  const password = String(fd.get("password") ?? "");
  const f = failures.get(email);
  if (f && f.n >= 8 && f.until > Date.now()) return { error: "Too many attempts. Please wait 15 minutes and try again." };

  const u = get<U>("SELECT * FROM users WHERE lower(email) = ?", email);
  const ok = !!u && bcrypt.compareSync(password, u.password_hash);
  const roleOk = ok && (area === "staff" ? u!.role !== "client" : u!.role === "client");
  if (!ok || !roleOk) {
    failures.set(email, { n: (f && f.until > Date.now() ? f.n : 0) + 1, until: Date.now() + 15 * 60_000 });
    // same message for wrong password and wrong area, so the page doesn't reveal which accounts exist
    return { error: area === "staff" ? "Invalid staff email or password." : "Invalid client ID, email or password." };
  }
  failures.delete(email);
  await createSession({ userId: u!.id, name: u!.name, email: u!.email, role: u!.role, clientId: u!.client_id });
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", u!.email, area === "staff" ? "Signed in to admin panel" : "Signed in to client portal");
  redirect(area === "staff" ? "/admin" : "/portal");
}

export async function loginStaff(_: LoginState, fd: FormData) {
  return attempt("staff", fd);
}

export async function loginClient(_: LoginState, fd: FormData) {
  return attempt("client", fd);
}

export async function logout() {
  const s = await getSession();
  await deleteSession();
  redirect(s && s.role !== "client" ? STAFF_LOGIN : CLIENT_LOGIN);
}
