import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";

const csv = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** CSV of active newsletter subscribers (for Mailchimp, Brevo, etc.). */
export async function GET() {
  await requireStaff(["admin", "staff"]);
  const rows = all<{ email: string; lang: string; created_at: string }>("SELECT email, lang, created_at FROM subscribers WHERE status = 'active' ORDER BY id");
  const body = ["email,language,signed_up", ...rows.map((r) => [r.email, r.lang, r.created_at].map(csv).join(","))].join("\n");
  return new Response("﻿" + body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bengalot-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
