import { NextResponse, type NextRequest } from "next/server";
import { get } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readUpload } from "@/lib/uploads";

/** Serves a library sample to admin/staff, or to anyone holding a private samples link that includes it (?t=token). */
export async function GET(req: NextRequest, ctx: RouteContext<"/files/sample/[id]">) {
  const notFound = () => new NextResponse("Not found", { status: 404 });
  const id = Number((await ctx.params).id);
  const f = get<{ file_path: string | null; mime: string | null; title: string }>("SELECT file_path, mime, title FROM samples WHERE id = ?", id);
  if (!f?.file_path) return notFound();
  const token = req.nextUrl.searchParams.get("t");
  let allowed = !!token && !!get("SELECT 1 ok FROM sample_link_items i JOIN sample_links l ON l.id = i.link_id WHERE i.sample_id = ? AND l.token = ?", id, token);
  if (!allowed) {
    const s = await getSession();
    allowed = s?.role === "admin" || s?.role === "staff";
  }
  const buf = allowed ? readUpload(f.file_path) : null;
  if (!buf) return notFound();
  const name = f.title.replace(/[^\w .-]/g, "").trim() || "sample";
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": f.mime ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${name}.${f.file_path.split(".").pop()}"`,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
