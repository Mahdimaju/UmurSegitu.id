import { NextRequest, NextResponse } from "next/server";
import { signWebhookPayload } from "@/lib/percentile";
import { createCheckoutTransaction, getTransactionByOrderId } from "@/lib/store";

const IS_SANDBOX_MODE = !process.env.PAYMENT_GATEWAY_KEY;

export async function GET(req: NextRequest) {
  const orderId = new URL(req.url).searchParams.get("orderId") || "";
  if (!orderId) {
    return NextResponse.json({ error: "orderId wajib diisi." }, { status: 400 });
  }
  const tx = getTransactionByOrderId(orderId);
  if (!tx) {
    return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json(
    {
      orderId: tx.orderId,
      status: tx.status,
      amountIdr: tx.amountIdr,
      playbookSlug: tx.playbookSlug,
      paidAt: tx.paidAt ?? null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  let body: { sessionToken?: string; playbookSlug?: string; buyerEmail?: string };
  try {
    body = (await req.json()) as {
      sessionToken?: string;
      playbookSlug?: string;
      buyerEmail?: string;
    };
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const sessionToken =
    body.sessionToken?.trim() || req.cookies.get("umursegitu_token")?.value || "";
  const playbookSlug = body.playbookSlug?.trim() || "";

  if (!sessionToken || !playbookSlug) {
    return NextResponse.json(
      { error: "sessionToken dan playbookSlug wajib diisi." },
      { status: 400 }
    );
  }

  const created = createCheckoutTransaction(sessionToken, playbookSlug, body.buyerEmail);
  if (!created.ok) {
    return NextResponse.json({ error: created.error }, { status: 404 });
  }

  const tx = created.transaction;
  return NextResponse.json({
    orderId: tx.orderId,
    status: tx.status,
    amountIdr: tx.amountIdr,
    playbookSlug: tx.playbookSlug,
    qrisPayload: tx.qrisPayload,
    sandboxMode: IS_SANDBOX_MODE,
    // Provided only in sandbox mode (no live payment gateway key) so the demo button exercises the real signed webhook endpoint
    ...(IS_SANDBOX_MODE
      ? { demoWebhookSignature: signWebhookPayload(tx.orderId, "paid") }
      : {}),
  });
}
