import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { formatCompactIdr, formatDots, formatRupiah, parseRupiahInput } from "./format";
import { INDUSTRIES, REGIONAL_BASELINES } from "./seed-data";
import type {
  AffiliateSlot,
  EmploymentStatus,
  EnvyProfile,
  HistogramBucket,
  RegionalBaseline,
  SubmissionRecord,
} from "./types";

export { formatCompactIdr, formatDots, formatRupiah, parseRupiahInput };

export const MAX_MONTHLY_INCOME = 500_000_000;
export const OUTLIER_INCOME_THRESHOLD = 150_000_000;
export const MAX_TOTAL_SAVINGS = 50_000_000_000;
export const MIN_AGE = 18;
export const MAX_AGE = 60;

const VALID_STATUSES = new Set<EmploymentStatus>([
  "employee",
  "freelance",
  "business",
  "student",
]);

const VALID_CITY_CODES = new Set(REGIONAL_BASELINES.map((c) => c.cityCode));
const VALID_INDUSTRIES = new Set<string>(INDUSTRIES);

export interface SubmissionPayloadInput {
  age: unknown;
  cityCode: unknown;
  employmentStatus: unknown;
  industry: unknown;
  roleTitle?: unknown;
  monthlyIncome: unknown;
  totalSavings: unknown;
  incomeSourceNote?: unknown;
  website?: unknown; // honeypot field
}

export interface ValidatedSubmissionInput {
  age: number;
  cityCode: string;
  employmentStatus: EmploymentStatus;
  industry: string;
  roleTitle: string;
  monthlyIncome: number;
  totalSavings: number;
  incomeSourceNote: string;
  isOutlier: boolean;
}

export function validateSubmissionInput(
  raw: SubmissionPayloadInput
): { ok: true; data: ValidatedSubmissionInput } | { ok: false; error: string; field?: string; isBot?: boolean } {
  if (typeof raw.website === "string" && raw.website.trim().length > 0) {
    return { ok: false, error: "Permintaan ditolak.", isBot: true };
  }

  const age = Number(raw.age);
  if (!Number.isInteger(age) || age < MIN_AGE || age > MAX_AGE) {
    return {
      ok: false,
      field: "age",
      error: `Usia harus berupa angka bulat antara ${MIN_AGE} sampai ${MAX_AGE} tahun.`,
    };
  }

  const cityCode = typeof raw.cityCode === "string" ? raw.cityCode.trim().toUpperCase() : "";
  if (!VALID_CITY_CODES.has(cityCode)) {
    return { ok: false, field: "cityCode", error: "Pilih kota atau kabupaten domisili yang tersedia." };
  }

  const employmentStatus = typeof raw.employmentStatus === "string" ? raw.employmentStatus.trim() : "";
  if (!VALID_STATUSES.has(employmentStatus as EmploymentStatus)) {
    return { ok: false, field: "employmentStatus", error: "Pilih status pekerjaan saat ini." };
  }

  const industry = typeof raw.industry === "string" ? raw.industry.trim() : "";
  if (!VALID_INDUSTRIES.has(industry)) {
    return { ok: false, field: "industry", error: "Pilih kategori industri dari daftar." };
  }

  const monthlyIncome = Number(raw.monthlyIncome);
  if (!Number.isFinite(monthlyIncome) || monthlyIncome < 0 || monthlyIncome > MAX_MONTHLY_INCOME) {
    return {
      ok: false,
      field: "monthlyIncome",
      error: "Penghasilan bulanan harus antara Rp 0 hingga Rp 500.000.000.",
    };
  }

  const totalSavings = Number(raw.totalSavings);
  if (!Number.isFinite(totalSavings) || totalSavings < 0 || totalSavings > MAX_TOTAL_SAVINGS) {
    return {
      ok: false,
      field: "totalSavings",
      error: "Total tabungan atau aset likuid harus bernilai minimal Rp 0.",
    };
  }

  const roleTitle = typeof raw.roleTitle === "string" ? raw.roleTitle.trim().slice(0, 80) : "";
  const incomeSourceNote = typeof raw.incomeSourceNote === "string" ? raw.incomeSourceNote.trim().slice(0, 400) : "";

  return {
    ok: true,
    data: {
      age,
      cityCode,
      employmentStatus: employmentStatus as EmploymentStatus,
      industry,
      roleTitle,
      monthlyIncome: Math.round(monthlyIncome),
      totalSavings: Math.round(totalSavings),
      incomeSourceNote,
      isOutlier: monthlyIncome > OUTLIER_INCOME_THRESHOLD,
    },
  };
}

// Abramowitz & Stegun 7.1.26 error function approximation for log-normal CDF
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * absX);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-absX * absX);
  return sign * y;
}

function logNormalCdf(value: number, median: number, sigma: number): number {
  if (value <= 0) return 0.01;
  const z = (Math.log(value) - Math.log(median)) / (sigma * Math.SQRT2);
  return 0.5 * (1 + erf(z));
}

function ageIncomeFactor(age: number): number {
  // Smooth career progression curve anchored at age 25 = 1.0
  const clamped = Math.max(18, Math.min(55, age));
  return Math.max(0.58, Math.min(2.35, Math.pow(1.055, clamped - 25)));
}

function ageSavingsMonthsFactor(age: number): number {
  // Expected baseline liquid savings expressed as months of median monthly income
  const workingYears = Math.max(0.5, age - 20);
  return Math.min(36, 1.5 + workingYears * 1.35);
}

export function clampPercentile(rawFraction: number): number {
  return Math.max(1, Math.min(99, Math.round(rawFraction * 100)));
}

export interface HybridCalculation {
  incomePercentile: number;
  savingsPercentile: number;
  baselinePercentile: number;
  crowdPercentile: number | null;
  sampleCount: number;
  crowdWeight: number;
  isAboveMedian: boolean;
  headlineBadge: string;
  realitySentence: string;
  satiricalCopy: string;
  histogram: HistogramBucket[];
  affiliateSlot: AffiliateSlot;
}

export function calculateHybridBenchmark(
  user: Pick<SubmissionRecord, "age" | "cityCode" | "monthlyIncome" | "totalSavings">,
  city: RegionalBaseline,
  approvedNonOutlierPool: SubmissionRecord[]
): HybridCalculation {
  const baselineMedianIncome = city.umrAmount * city.medianMultiplier * ageIncomeFactor(user.age);
  const sigmaIncome = 0.72;
  const baselineIncomeFrac = logNormalCdf(user.monthlyIncome, baselineMedianIncome, sigmaIncome);
  const baselinePercentile = clampPercentile(baselineIncomeFrac);

  // Cohort: same city and within +-3 years age window (excluding self if present)
  const cohort = approvedNonOutlierPool.filter(
    (s) => s.cityCode === user.cityCode && Math.abs(s.age - user.age) <= 3
  );
  const sampleCount = cohort.length;
  // PRD §5 F2: w = min(1, N / 50)
  const crowdWeight = Math.min(1, sampleCount / 50);

  let crowdIncomeFrac: number | null = null;
  if (sampleCount > 0) {
    const belowCount = cohort.filter((s) => s.monthlyIncome < user.monthlyIncome).length;
    const equalCount = cohort.filter((s) => s.monthlyIncome === user.monthlyIncome).length;
    crowdIncomeFrac = (belowCount + 0.5 * equalCount) / sampleCount;
  }

  const finalIncomeFrac =
    crowdIncomeFrac === null
      ? baselineIncomeFrac
      : (1 - crowdWeight) * baselineIncomeFrac + crowdWeight * crowdIncomeFrac;

  const incomePercentile = clampPercentile(finalIncomeFrac);

  // Savings percentile (same hybrid formula)
  const baselineMedianSavings = baselineMedianIncome * ageSavingsMonthsFactor(user.age);
  const baselineSavingsFrac = logNormalCdf(user.totalSavings, baselineMedianSavings, 1.15);
  let crowdSavingsFrac: number | null = null;
  if (sampleCount > 0) {
    const belowSav = cohort.filter((s) => s.totalSavings < user.totalSavings).length;
    const equalSav = cohort.filter((s) => s.totalSavings === user.totalSavings).length;
    crowdSavingsFrac = (belowSav + 0.5 * equalSav) / sampleCount;
  }
  const finalSavingsFrac =
    crowdSavingsFrac === null
      ? baselineSavingsFrac
      : (1 - crowdWeight) * baselineSavingsFrac + crowdWeight * crowdSavingsFrac;
  const savingsPercentile = clampPercentile(finalSavingsFrac);

  const isAboveMedian = incomePercentile >= 50;
  const topPercent = Math.max(1, 100 - incomePercentile);
  const headlineBadge = isAboveMedian ? `TOP ${topPercent}%` : `BAWAH ${100 - incomePercentile}%`;

  const realitySentence = isAboveMedian
    ? `Penghasilanmu lebih tinggi dari ${incomePercentile}% orang berusia ${user.age} tahun di ${city.cityName}.`
    : `Penghasilanmu lebih rendah dari ${100 - incomePercentile}% orang berusia ${user.age} tahun di ${city.cityName}.`;

  const satiricalCopy = buildSatiricalCopy(incomePercentile, user.age, city.cityName);
  const histogram = buildHistogram(user.monthlyIncome, baselineMedianIncome, sigmaIncome);
  const affiliateSlot = buildAffiliateSlot(incomePercentile, savingsPercentile);

  return {
    incomePercentile,
    savingsPercentile,
    baselinePercentile,
    crowdPercentile: crowdIncomeFrac === null ? null : clampPercentile(crowdIncomeFrac),
    sampleCount,
    crowdWeight: Number(crowdWeight.toFixed(2)),
    isAboveMedian,
    headlineBadge,
    realitySentence,
    satiricalCopy,
    histogram,
    affiliateSlot,
  };
}

function buildSatiricalCopy(percentile: number, age: number, cityName: string): string {
  if (percentile >= 90) {
    return `Lebih tinggi dari ${percentile}% umur ${age} tahun di ${cityName}. Aman buat pamer tipis tanpa sebut nominal.`;
  }
  if (percentile >= 70) {
    return `Di atas ${percentile}% teman seumuran di ${cityName}. Cukup tenang, tapi puncak kurva masih jauh di kanan.`;
  }
  if (percentile >= 50) {
    return `Sedikit di atas garis tengah umur ${age} di ${cityName}. Nyaman untuk bertahan, belum cukup untuk berhenti cari lompatan.`;
  }
  if (percentile >= 25) {
    return `Di bawah ${100 - percentile}% umur ${age} tahun di ${cityName}. Saatnya cek ulang nilai pasar atau buka peluang baru.`;
  }
  return `Di bawah ${100 - percentile}% umur ${age} tahun di ${cityName}. Waktunya perbarui CV atau bangun sumber pendapatan tambahan.`;
}

function buildHistogram(userIncome: number, medianIncome: number, sigma: number): HistogramBucket[] {
  // 12 quantile-spaced editorial bars from 0.2x median up to 5.5x median
  const maxAnchor = Math.max(medianIncome * 5.2, userIncome * 1.05, 12_000_000);
  const step = maxAnchor / 12;
  const buckets: HistogramBucket[] = [];
  let maxDensity = 0;

  for (let i = 0; i < 12; i++) {
    const minVal = i * step;
    const maxVal = i === 11 ? Number.POSITIVE_INFINITY : (i + 1) * step;
    const cdfLow = i === 0 ? 0 : logNormalCdf(minVal, medianIncome, sigma);
    const cdfHigh = i === 11 ? 1 : logNormalCdf(maxVal, medianIncome, sigma);
    const density = Math.max(0.04, cdfHigh - cdfLow);
    if (density > maxDensity) maxDensity = density;

    const isUserBucket =
      (i === 0 && userIncome <= (i + 1) * step) ||
      (i === 11 && userIncome >= minVal) ||
      (userIncome >= minVal && userIncome < maxVal);

    buckets.push({
      index: i,
      minIncome: Math.round(minVal),
      maxIncome: Number.isFinite(maxVal) ? Math.round(maxVal) : Math.round(maxAnchor),
      label: formatCompactIdr(Math.round(minVal)),
      density,
      isUserBucket,
    });
  }

  return buckets.map((b) => ({
    ...b,
    density: Math.max(14, Math.round((b.density / maxDensity) * 100)),
  }));
}

function buildAffiliateSlot(incomePercentile: number, savingsPercentile: number): AffiliateSlot {
  if (incomePercentile < 50) {
    return {
      category: "upskilling",
      label: "REKOMENDASI RELEVAN",
      title: "Peta Skill Bergaji Tinggi untuk Lompatan Karier",
      description:
        "Fokus pada keahlian teknis, analitik data, atau pemasaran performa yang paling sering muncul di kelompok persentil atas.",
      ctaLabel: "Lihat Ringkasan Metodologi & Peta Skill",
      href: "/privasi#peta-skill",
      disclosure: "Slot afiliasi kontekstual (non-sponsor saat MVP). Bukan nasihat keuangan.",
    };
  }
  if (savingsPercentile >= 65) {
    return {
      category: "investment",
      label: "REKOMENDASI RELEVAN",
      title: "Alokasi Kas Likuid: Reksa Dana Pasar Uang & SBN",
      description:
        "Tabunganmu berada di atas mayoritas seumuran. Cek perbandingan instrumen berisiko rendah terdaftar OJK sebelum dana mengendap di rekening biasa.",
      ctaLabel: "Pelajari Panduan Alokasi Aset",
      href: "/privasi#alokasi-aset",
      disclosure: "Slot afiliasi kontekstual (non-sponsor saat MVP). Bukan nasihat investasi.",
    };
  }
  return {
    category: "career",
    label: "REKOMENDASI RELEVAN",
    title: "Negosiasi Kompensasi & Peluang Kerja Remote Regional",
    description:
      "Penghasilanmu sudah di atas median lokal. Kenaikan terbesar berikutnya biasanya datang dari pasar regional atau arus kas sampingan.",
    ctaLabel: "Baca Catatan Pasar Kerja",
    href: "/privasi#peta-skill",
    disclosure: "Slot afiliasi kontekstual (non-sponsor saat MVP).",
  };
}

// PRD §5 F3: age <= user_age (prioritize <), income 1.8x..6x, non-outlier, max 8
export function selectEnvyFeed(
  user: Pick<SubmissionRecord, "id" | "age" | "monthlyIncome">,
  pool: SubmissionRecord[],
  cityMap: Map<string, RegionalBaseline>,
  isUnlocked: boolean
): EnvyProfile[] {
  const effectiveFloor = Math.max(user.monthlyIncome, 2_500_000);
  const minIncome = Math.round(effectiveFloor * 1.8);
  const maxIncome = Math.round(effectiveFloor * 6.0);

  const candidates = pool.filter(
    (item) =>
      item.id !== user.id &&
      item.isApproved &&
      !item.isOutlier &&
      item.age <= user.age &&
      item.monthlyIncome >= minIncome &&
      item.monthlyIncome <= maxIncome
  );

  // Prioritize strictly younger first, then closest compelling multiple (~2.5x - 3.5x)
  candidates.sort((a, b) => {
    const aYounger = a.age < user.age ? 0 : 1;
    const bYounger = b.age < user.age ? 0 : 1;
    if (aYounger !== bYounger) return aYounger - bYounger;
    if (a.age !== b.age) return a.age - b.age;
    return b.monthlyIncome - a.monthlyIncome;
  });

  return candidates.slice(0, 8).map((item) => {
    const ratio = user.monthlyIncome > 0 ? item.monthlyIncome / user.monthlyIncome : item.monthlyIncome / effectiveFloor;
    const city = cityMap.get(item.cityCode);
    return {
      id: item.id,
      age: item.age,
      cityName: city?.cityName ?? item.cityCode,
      industry: item.industry,
      employmentStatus: item.employmentStatus,
      monthlyIncome: item.monthlyIncome,
      ratioToUser: Number(ratio.toFixed(1)),
      isUnlocked,
      ...(isUnlocked
        ? {
            roleTitle: item.roleTitle || "Peran Anonim",
            careerJumpSummary: item.careerJumpSummary || item.incomeSourceNote || "Tidak ada catatan riwayat karier.",
            coreSkills: item.coreSkills ?? [],
            sideIncomeDetail: item.sideIncomeDetail || "Tidak mencantumkan rincian side income.",
          }
        : {}),
    };
  });
}

// Daily rotating salt IP hash (PRD §9.1) so raw IP is never stored
export function hashIpDaily(ip: string, date = new Date()): string {
  const daySalt = date.toISOString().slice(0, 10);
  const serverSalt = process.env.IP_HASH_SALT || "umursegitu-local-daily-salt";
  return createHash("sha256").update(`${ip}:${daySalt}:${serverSalt}`).digest("hex");
}

function getWebhookSecret(): string {
  return process.env.PAYMENT_WEBHOOK_SECRET || "umursegitu-dev-webhook-secret";
}

export function signWebhookPayload(orderId: string, status: string): string {
  return createHmac("sha256", getWebhookSecret()).update(`${orderId}:${status}`).digest("hex");
}

export function verifyWebhookSignature(orderId: string, status: string, signature: string): boolean {
  if (!signature || signature.length !== 64) return false;
  const expected = signWebhookPayload(orderId, status);
  try {
    return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}
