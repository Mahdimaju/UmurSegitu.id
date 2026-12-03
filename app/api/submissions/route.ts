import { NextRequest, NextResponse } from "next/server";
import {
  hashIpDaily,
  validateSubmissionInput,
  type SubmissionPayloadInput,
} from "@/lib/percentile";
import { countRecentSubmissionsByIpHash, createSubmission } from "@/lib/store";

const MAX_SUBMISSIONS_PER_DAY = 2;

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export async function POST(req: NextRequest) {
  let body: SubmissionPayloadInput;
  try {
    body = (await req.json()) as SubmissionPayloadInput;
  } catch {
    return NextResponse.json(
      { error: "Format data JSON tidak valid." },
      { status: 400 }
    );
  }

  const validated = validateSubmissionInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, field: validated.field },
      { status: validated.isBot ? 403 : 400 }
    );
  }

  const ipHash = hashIpDaily(extractClientIp(req));
  const recentCount = countRecentSubmissionsByIpHash(ipHash);
  const existingToken = req.cookies.get("umursegitu_token")?.value;

  if (recentCount >= MAX_SUBMISSIONS_PER_DAY) {
    return NextResponse.json(
      {
        error:
          "Batas 2 pengiriman anonim dalam 24 jam sudah tercapai untuk jaringan ini. Buka hasil terakhirmu atau coba lagi besok.",
        existingToken: existingToken || null,
      },
      { status: 429 }
    );
  }

  const record = createSubmission(validated.data, ipHash);

  const response = NextResponse.json(
    {
      sessionToken: record.sessionToken,
      isOutlier: record.isOutlier,
    },
    { status: 201 }
  );

  response.cookies.set("umursegitu_token", record.sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });

  return response;
}
