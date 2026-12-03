import { NextResponse } from "next/server";
import { getCities } from "@/lib/store";

export async function GET() {
  return NextResponse.json(
    { cities: getCities() },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
