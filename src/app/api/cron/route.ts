import { NextResponse, type NextRequest } from "next/server";
import { runJobs } from "@/lib/jobs";

/**
 * Daily job endpoint for an external scheduler (Coolify scheduled task, cron-job.org, Uptime Kuma…):
 *   GET https://yourdomain.com/api/cron?key=<CRON_SECRET>
 * Bills monthly plans and sends renewal / overdue emails.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.nextUrl.searchParams.get("key") !== secret) return NextResponse.json({ ok: false }, { status: 401 });
  const result = await runJobs();
  return NextResponse.json({ ok: true, ...result });
}
