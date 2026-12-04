import { NextResponse, type NextRequest } from "next/server";
import { getSessionByRef, settleZiniSession } from "@/lib/payments";

// Server-to-server notification from ZiniPay. The body is treated only as a hint:
// the payment is re-checked with ZiniPay's verify API before anything is recorded.
async function handle(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get("ref") ?? "";
  let ziniInvoiceId = req.nextUrl.searchParams.get("invoice_id");
  if (!ziniInvoiceId && req.method === "POST") {
    const body = (await req.json().catch(() => null)) as { invoice_id?: string } | null;
    ziniInvoiceId = body?.invoice_id ?? null;
  }
  const s = ref ? getSessionByRef(ref) : undefined;
  if (!s) return NextResponse.json({ ok: false, error: "unknown session" }, { status: 404 });
  const result = await settleZiniSession(s, ziniInvoiceId);
  return NextResponse.json({ ok: true, result });
}

export const GET = handle;
export const POST = handle;
