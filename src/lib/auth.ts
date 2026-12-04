import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { get } from "./db";

export type Role = "admin" | "finance" | "staff" | "client";
export type Session = { userId: number; name: string; email: string; role: Role; clientId: number | null };

const COOKIE = "bsa_session";
const DEV_SECRET = "dev-only-secret-change-me-in-production-please-32chars";
const RAW_SECRET = process.env.SESSION_SECRET || DEV_SECRET;
if (process.env.NODE_ENV === "production" && RAW_SECRET.trim().length < 32) {
  throw new Error("SESSION_SECRET must be set to a unique random value of at least 32 characters in production.");
}
const secret = new TextEncoder().encode(RAW_SECRET);

export async function encrypt(s: Session) {
  return new SignJWT({ ...s })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function decrypt(token?: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return payload as unknown as Session;
  } catch {
    return null;
  }
}

export async function createSession(s: Session) {
  const token = await encrypt(s);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const s = await decrypt((await cookies()).get(COOKIE)?.value);
  if (!s) return null;
  // Load current authorization data so deleted or demoted users do not retain access.
  const u = get<{ id: number; name: string; email: string; role: Role; client_id: number | null }>(
    "SELECT id, name, email, role, client_id FROM users WHERE id = ?",
    s.userId,
  );
  return u ? { userId: u.id, name: u.name, email: u.email, role: u.role, clientId: u.client_id } : null;
}

export const STAFF_LOGIN = "/admin/login";
export const CLIENT_LOGIN = "/login";

/** Staff-only pages. Not signed in → admin login. Clients are sent back to their portal. */
export async function requireStaff(roles: Role[] = ["admin", "finance", "staff"]) {
  const s = await getSession();
  if (!s) redirect(STAFF_LOGIN);
  if (s.role === "client") redirect("/portal");
  if (!roles.includes(s.role)) redirect("/admin");
  return s;
}

/** Client-only pages. Not signed in → client login. Staff are sent to the admin panel. */
export async function requireClient() {
  const s = await getSession();
  if (!s) redirect(CLIENT_LOGIN);
  if (s.role !== "client" || !s.clientId) redirect("/admin");
  return s as Session & { clientId: number };
}

export const SESSION_COOKIE = COOKIE;
