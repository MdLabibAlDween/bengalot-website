import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { isHiddenPath } from "@/lib/admin-sections";

const DEV_SECRET = "dev-only-secret-change-me-in-production-please-32chars";
const SECRET = new TextEncoder().encode(process.env.SESSION_SECRET || DEV_SECRET);

async function roleFromRequest(req: NextRequest): Promise<string | null> {
  const token = req.cookies.get("bsa_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET, { algorithms: ["HS256"] });
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const bangla = pathname === "/bn" || pathname.startsWith("/bn/");
  const effectivePath = bangla ? pathname.replace(/^\/bn/, "") || "/" : pathname;

  // Verify sessions at the edge before rendering. Page/action guards remain the
  // authoritative database-backed checks, but this prevents unauthorized page
  // data from being streamed while a layout redirect is resolved.
  const role = await roleFromRequest(req);
  const isAdmin = effectivePath === "/admin" || effectivePath.startsWith("/admin/");
  if (isAdmin && effectivePath !== "/admin/login" && (!role || role === "client")) {
    return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
  }
  if (isHiddenPath(effectivePath)) {
    return NextResponse.redirect(new URL(isAdmin ? "/admin" : "/portal", req.nextUrl));
  }
  if (isAdmin) {
    const financeOnly = /^\/admin\/(invoices|payments|subscriptions)(\/|$)/.test(effectivePath);
    const staffOnly = /^\/admin\/(tickets|content|samples)(\/|$)/.test(effectivePath);
    const adminOnly = /^\/admin\/(team|integrations)(\/|$)/.test(effectivePath);
    const allowed =
      (!financeOnly && !staffOnly && !adminOnly) ||
      (financeOnly && (role === "admin" || role === "finance")) ||
      (staffOnly && (role === "admin" || role === "staff")) ||
      (adminOnly && role === "admin");
    if (!allowed) return NextResponse.redirect(new URL("/admin", req.nextUrl));
  }
  if (/^\/portal(\/|$)/.test(effectivePath) && role !== "client") {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }
  if (/^\/(portal|invoice)(\/|$)/.test(effectivePath) && !role) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }
  if (/^\/invoice(\/|$)/.test(effectivePath) && role === "staff") {
    return NextResponse.redirect(new URL("/admin", req.nextUrl));
  }

  // Bangla site: /bn/... is served by the same pages with x-lang: bn
  if (bangla) {
    const url = req.nextUrl.clone();
    url.pathname = effectivePath;
    const h = new Headers(req.headers);
    h.set("x-lang", "bn");
    return NextResponse.rewrite(url, { request: { headers: h } });
  }

  // strip any spoofed language header on normal requests
  const h = new Headers(req.headers);
  h.delete("x-lang");
  return NextResponse.next({ request: { headers: h } });
}

export const config = {
  matcher: ["/((?!_next/|api/|favicon|icon|apple-icon|opengraph-image|robots.txt|sitemap.xml|manifest|images/|brand/|payments/).*)"],
};
