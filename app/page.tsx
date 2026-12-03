import { cookies } from "next/headers";
import { Suspense } from "react";
import { LandingClient } from "@/components/LandingClient";
import { REGIONAL_BASELINES, SEED_SUBMISSIONS } from "@/lib/seed-data";
import { getBenchmarkResult, getLandingStats } from "@/lib/store";

const FEATURED_CODES = ["JKT", "BDG", "SBY", "YOG"];
const FEATURED_CITIES = FEATURED_CODES.map(
  (code) => REGIONAL_BASELINES.find((c) => c.cityCode === code)!
);

const STATIC_TICKER_FALLBACK = SEED_SUBMISSIONS.slice(0, 6).map((s) => ({
  id: s.id,
  age: s.age,
  cityName:
    REGIONAL_BASELINES.find((c) => c.cityCode === s.cityCode)?.cityName ??
    s.cityCode,
  industry: s.industry.split(" / ")[0],
  monthlyIncome: s.monthlyIncome,
  isCurated: true,
}));

async function LiveLandingContent() {
  const stats = getLandingStats();
  const cookieStore = await cookies();
  const rawToken = cookieStore.get("umursegitu_token")?.value ?? null;
  const existingToken =
    rawToken && getBenchmarkResult(rawToken) ? rawToken : null;

  return (
    <LandingClient
      totalRecords={stats.totalRecords}
      userSubmissionCount={stats.userSubmissionCount}
      tickerItems={stats.tickerItems}
      featuredCities={FEATURED_CITIES}
      existingToken={existingToken}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <LandingClient
          totalRecords={SEED_SUBMISSIONS.length}
          userSubmissionCount={0}
          tickerItems={STATIC_TICKER_FALLBACK}
          featuredCities={FEATURED_CITIES}
          existingToken={null}
        />
      }
    >
      <LiveLandingContent />
    </Suspense>
  );
}
