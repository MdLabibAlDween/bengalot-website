import { NextResponse, type NextRequest } from "next/server";
import { get } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readUpload } from "@/lib/uploads";

/**
 * Serves an uploaded design sample. Allowed for:
 *  - staff
 *  - the client who owns the project (portal login)
 *  - anyone holding the project's private proposal link (?t=token)
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/files/design/[id]">) {
  const id = Number((await ctx.params).id);
  const d = get<{ file_path: string | null; mime: string | null; title: string; client_id: number; proposal_token: string | null }>(
    "SELECT d.file_path, d.mime, d.title, p.client_id, p.proposal_token FROM project_designs d JOIN projects p ON p.id = d.project_id WHERE d.id = ?",
    id,
  );
  if (!d?.file_path) return new NextResponse("Not found", { status: 404 });
  const token = req.nextUrl.searchParams.get("t");
  let allowed = !!token && !!d.proposal_token && token === d.proposal_token;
  if (!allowed) {
    const s = await getSession();
    allowed = !!s && (s.role !== "client" || s.clientId === d.client_id);
  }
  if (!allowed) return new NextResponse("Not found", { status: 404 });
  const buf = readUpload(d.file_path);
  if (!buf) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": d.mime ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${d.title.replace(/[^\w .-]/g, "")}.${d.file_path.split(".").pop()}"`,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
