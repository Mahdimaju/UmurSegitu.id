import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  calculateHybridBenchmark,
  selectEnvyFeed,
  type ValidatedSubmissionInput,
} from "./percentile";
import { REGIONAL_BASELINES, SEED_PLAYBOOKS, SEED_SUBMISSIONS } from "./seed-data";
import type {
  BenchmarkResult,
  Playbook,
  RegionalBaseline,
  SubmissionRecord,
  TickerPreview,
  TransactionRecord,
} from "./types";

// shortcut: file-backed JSON store instead of Supabase Postgres; swap lib/store.ts queries to Supabase RPC when credentials are provisioned
interface StoreSchema {
  submissions: SubmissionRecord[];
  transactions: TransactionRecord[];
}

const STORE_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(STORE_DIR, "store.json");
const CITY_MAP = new Map<string, RegionalBaseline>(
  REGIONAL_BASELINES.map((c) => [c.cityCode, c])
);

let memoryFallback: StoreSchema | null = null;

function createInitialStore(): StoreSchema {
  return {
    submissions: [...SEED_SUBMISSIONS],
    transactions: [],
  };
}

function readStore(): StoreSchema {
  if (memoryFallback) return memoryFallback;
  try {
    const raw = readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as StoreSchema;
    if (Array.isArray(parsed.submissions) && Array.isArray(parsed.transactions)) {
      return parsed;
    }
  } catch {
    // First boot or missing file: initialize cleanly from curated seed
  }
  const initial = createInitialStore();
  writeStore(initial);
  return initial;
}

function writeStore(next: StoreSchema): void {
  try {
    mkdirSync(STORE_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
    writeFileSync(tmpPath, JSON.stringify(next, null, 2), "utf8");
    renameSync(tmpPath, STORE_PATH);
    memoryFallback = null;
  } catch {
    // Fallback for read-only serverless environments
    memoryFallback = next;
  }
}

export function getCities(): RegionalBaseline[] {
  return REGIONAL_BASELINES;
}

export function getCityByCode(code: string): RegionalBaseline | undefined {
  return CITY_MAP.get(code.toUpperCase());
}

export function getLandingStats(): {
  totalRecords: number;
  userSubmissionCount: number;
  curatedSeedCount: number;
  tickerItems: TickerPreview[];
} {
  const store = readStore();
  const approved = store.submissions.filter((s) => s.isApproved && !s.isOutlier);
  const curatedSeedCount = approved.filter((s) => s.isCuratedSeed).length;
  const userSubmissionCount = approved.length - curatedSeedCount;

  // Show newest valid non-outlier submissions mixed with curated high-interest profiles
  const tickerItems: TickerPreview[] = approved
    .slice()
    .sort((a, b) => (a.isCuratedSeed === b.isCuratedSeed ? b.monthlyIncome - a.monthlyIncome : a.isCuratedSeed ? 1 : -1))
    .slice(0, 8)
    .map((s) => ({
      id: s.id,
      age: s.age,
      cityName: CITY_MAP.get(s.cityCode)?.cityName ?? s.cityCode,
      industry: s.industry.split(" / ")[0],
      monthlyIncome: s.monthlyIncome,
      isCurated: Boolean(s.isCuratedSeed),
    }));

  return {
    totalRecords: approved.length,
    userSubmissionCount,
    curatedSeedCount,
    tickerItems,
  };
}

export function countRecentSubmissionsByIpHash(ipHash: string, windowMs = 24 * 60 * 60 * 1000): number {
  const store = readStore();
  const cutoff = Date.now() - windowMs;
  return store.submissions.filter(
    (s) => !s.isCuratedSeed && s.ipHash === ipHash && Date.parse(s.createdAt) >= cutoff
  ).length;
}

export function createSubmission(input: ValidatedSubmissionInput, ipHash: string): SubmissionRecord {
  const store = readStore();
  const record: SubmissionRecord = {
    id: randomUUID(),
    sessionToken: randomUUID(),
    age: input.age,
    cityCode: input.cityCode,
    employmentStatus: input.employmentStatus,
    industry: input.industry,
    roleTitle: input.roleTitle,
    monthlyIncome: input.monthlyIncome,
    totalSavings: input.totalSavings,
    incomeSourceNote: input.incomeSourceNote,
    ipHash,
    isOutlier: input.isOutlier,
    isApproved: true,
    createdAt: new Date().toISOString(),
  };

  store.submissions.push(record);
  writeStore(store);
  return record;
}

export function selectPlaybookForAge(age: number): Playbook {
  return (
    SEED_PLAYBOOKS.find((p) => age >= p.ageMin && age <= p.ageMax) ??
    SEED_PLAYBOOKS[1]
  );
}

export function getPlaybookBySlug(slug: string): Playbook | undefined {
  return SEED_PLAYBOOKS.find((p) => p.slug === slug && p.isPublished);
}

export function hasPaidAccess(sessionToken: string, playbookSlug?: string): boolean {
  const store = readStore();
  return store.transactions.some(
    (t) =>
      t.sessionToken === sessionToken &&
      t.status === "paid" &&
      (!playbookSlug || t.playbookSlug === playbookSlug)
  );
}

export function getBenchmarkResult(sessionToken: string): BenchmarkResult | null {
  const store = readStore();
  const user = store.submissions.find((s) => s.sessionToken === sessionToken);
  if (!user) return null;

  const city = CITY_MAP.get(user.cityCode) ?? REGIONAL_BASELINES[0];
  const approvedPool = store.submissions.filter((s) => s.isApproved && !s.isOutlier);

  const calc = calculateHybridBenchmark(user, city, approvedPool);
  const unlockedSlugs = store.transactions
    .filter((t) => t.sessionToken === sessionToken && t.status === "paid")
    .map((t) => t.playbookSlug);

  const isUnlocked = unlockedSlugs.length > 0;
  const envyFeed = selectEnvyFeed(user, approvedPool, CITY_MAP, isUnlocked);
  const playbook = selectPlaybookForAge(user.age);

  return {
    sessionToken: user.sessionToken,
    age: user.age,
    cityCode: city.cityCode,
    cityName: city.cityName,
    province: city.province,
    umrAmount: city.umrAmount,
    employmentStatus: user.employmentStatus,
    industry: user.industry,
    roleTitle: user.roleTitle,
    monthlyIncome: user.monthlyIncome,
    totalSavings: user.totalSavings,
    isOutlier: user.isOutlier,
    incomePercentile: calc.incomePercentile,
    savingsPercentile: calc.savingsPercentile,
    isAboveMedian: calc.isAboveMedian,
    headlineBadge: calc.headlineBadge,
    realitySentence: calc.realitySentence,
    satiricalCopy: calc.satiricalCopy,
    sampleCount: calc.sampleCount,
    crowdWeight: calc.crowdWeight,
    baselinePercentile: calc.baselinePercentile,
    crowdPercentile: calc.crowdPercentile,
    histogram: calc.histogram,
    envyFeed,
    unlockedPlaybookSlugs: unlockedSlugs,
    recommendedPlaybook: {
      id: playbook.id,
      slug: playbook.slug,
      title: playbook.title,
      priceIdr: playbook.priceIdr,
      caseCount: playbook.cases.length,
      teaserSummary: playbook.teaserSummary,
    },
    affiliateSlot: calc.affiliateSlot,
    createdAt: user.createdAt,
  };
}

export function createCheckoutTransaction(
  sessionToken: string,
  playbookSlug: string,
  buyerEmail?: string
): { ok: true; transaction: TransactionRecord } | { ok: false; error: string } {
  const store = readStore();
  const user = store.submissions.find((s) => s.sessionToken === sessionToken);
  if (!user) {
    return { ok: false, error: "Sesi komparasi tidak ditemukan. Silakan isi data di halaman /cek." };
  }

  const playbook = getPlaybookBySlug(playbookSlug);
  if (!playbook) {
    return { ok: false, error: "Playbook tidak ditemukan." };
  }

  // Return existing paid or recent pending transaction for same session + playbook
  const existing = store.transactions.find(
    (t) =>
      t.sessionToken === sessionToken &&
      t.playbookSlug === playbook.slug &&
      (t.status === "paid" || t.status === "pending")
  );
  if (existing) {
    return { ok: true, transaction: existing };
  }

  const orderId = `US-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const qrisPayload = `00020101021226620016ID.UMURSEGITU.WWW0215${orderId}5204581553033605405${playbook.priceIdr}5802ID5913UMURSEGITU.ID6007JAKARTA6304DEMO`;

  const tx: TransactionRecord = {
    id: randomUUID(),
    orderId,
    sessionToken,
    buyerEmail: buyerEmail?.trim() || undefined,
    playbookId: playbook.id,
    playbookSlug: playbook.slug,
    amountIdr: playbook.priceIdr,
    status: "pending",
    paymentMethod: "qris",
    qrisPayload,
    createdAt: new Date().toISOString(),
  };

  store.transactions.push(tx);
  writeStore(store);
  return { ok: true, transaction: tx };
}

export function getTransactionByOrderId(orderId: string): TransactionRecord | undefined {
  const store = readStore();
  return store.transactions.find((t) => t.orderId === orderId);
}

export function markTransactionStatus(
  orderId: string,
  status: "paid" | "expired" | "failed"
): TransactionRecord | null {
  const store = readStore();
  const tx = store.transactions.find((t) => t.orderId === orderId);
  if (!tx) return null;

  tx.status = status;
  if (status === "paid" && !tx.paidAt) {
    tx.paidAt = new Date().toISOString();
  }
  writeStore(store);
  return tx;
}
