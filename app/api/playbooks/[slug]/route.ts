import { NextRequest, NextResponse } from "next/server";
import { getPlaybookBySlug, hasPaidAccess } from "@/lib/store";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const playbook = getPlaybookBySlug(slug);
  if (!playbook) {
    return NextResponse.json({ error: "Playbook tidak ditemukan." }, { status: 404 });
  }

  const token =
    new URL(req.url).searchParams.get("token")?.trim() ||
    req.cookies.get("umursegitu_token")?.value ||
    "";

  const unlocked = Boolean(token && hasPaidAccess(token, playbook.slug));

  if (!unlocked) {
    return NextResponse.json(
      {
        unlocked: false,
        id: playbook.id,
        slug: playbook.slug,
        title: playbook.title,
        ageMin: playbook.ageMin,
        ageMax: playbook.ageMax,
        industryTag: playbook.industryTag,
        teaserSummary: playbook.teaserSummary,
        priceIdr: playbook.priceIdr,
        caseCount: playbook.cases.length,
      },
      { status: 402, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      unlocked: true,
      ...playbook,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
