import { NextResponse } from "next/server";
import { getBenchmarkResult } from "@/lib/store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  if (!token || token.length < 8) {
    return NextResponse.json(
      { error: "Token hasil tidak valid." },
      { status: 400 }
    );
  }

  const result = getBenchmarkResult(token);
  if (!result) {
    return NextResponse.json(
      { error: "Data komparasi untuk token ini tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
