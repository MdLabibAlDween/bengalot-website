import { NextResponse, type NextRequest } from "next/server";
import { getSessionByRef, settleZiniSession } from "@/lib/payments";

// Customer lands here after paying on ZiniPay's hosted page.
export async function GET(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get("ref") ?? "";
  const ziniInvoiceId = req.nextUrl.searchParams.get("invoice_id");
  const s = ref ? getSessionByRef(ref) : undefined;
  if (!s) return NextResponse.redirect(new URL("/portal/invoices", req.nextUrl));
  const result = await settleZiniSession(s, ziniInvoiceId);
  return NextResponse.redirect(new URL(`/portal/invoices/${s.invoice_id}?payment=${result}`, req.nextUrl));
}
