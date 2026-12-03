import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/percentile";
import { markTransactionStatus } from "@/lib/store";

export async function POST(req: NextRequest) {
  let body: { orderId?: string; status?: string };
  try {
    body = (await req.json()) as { orderId?: string; status?: string };
  } catch {
    return NextResponse.json({ error: "Payload webhook tidak valid." }, { status: 400 });
  }

  const orderId = body.orderId?.trim() || "";
  const status = body.status?.trim() || "";
  const signature = req.headers.get("x-webhook-signature")?.trim() || "";

  if (!orderId || !["paid", "expired", "failed"].includes(status)) {
    return NextResponse.json({ error: "Field orderId atau status tidak valid." }, { status: 400 });
  }

  if (!verifyWebhookSignature(orderId, status, signature)) {
    return NextResponse.json({ error: "Tanda tangan kriptografi webhook tidak valid." }, { status: 401 });
  }

  const updated = markTransactionStatus(orderId, status as "paid" | "expired" | "failed");
  if (!updated) {
    return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    orderId: updated.orderId,
    status: updated.status,
    paidAt: updated.paidAt ?? null,
  });
}
