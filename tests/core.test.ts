import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateHybridBenchmark,
  formatCompactIdr,
  formatRupiah,
  hashIpDaily,
  parseRupiahInput,
  selectEnvyFeed,
  signWebhookPayload,
  validateSubmissionInput,
  verifyWebhookSignature,
} from "../lib/percentile";
import { REGIONAL_BASELINES, SEED_SUBMISSIONS } from "../lib/seed-data";
import type { SubmissionRecord } from "../lib/types";

const jakarta = REGIONAL_BASELINES.find((c) => c.cityCode === "JKT")!;
const bandung = REGIONAL_BASELINES.find((c) => c.cityCode === "BDG")!;
const cityMap = new Map(REGIONAL_BASELINES.map((c) => [c.cityCode, c]));

test("validateSubmissionInput enforces age, income bounds, outlier flag, and honeypot", () => {
  const valid = validateSubmissionInput({
    age: 26,
    cityCode: "bdg",
    employmentStatus: "employee",
    industry: "Tech / Software / SaaS",
    monthlyIncome: 12_000_000,
    totalSavings: 45_000_000,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.cityCode, "BDG");
    assert.equal(valid.data.isOutlier, false);
  }

  const outlier = validateSubmissionInput({
    age: 30,
    cityCode: "JKT",
    employmentStatus: "business",
    industry: "E-Commerce / Retail Digital",
    monthlyIncome: 180_000_000,
    totalSavings: 900_000_000,
  });
  assert.equal(outlier.ok, true);
  if (outlier.ok) {
    assert.equal(outlier.data.isOutlier, true);
  }

  const tooHigh = validateSubmissionInput({
    age: 30,
    cityCode: "JKT",
    employmentStatus: "business",
    industry: "E-Commerce / Retail Digital",
    monthlyIncome: 600_000_000,
    totalSavings: 0,
  });
  assert.equal(tooHigh.ok, false);

  const bot = validateSubmissionInput({
    age: 25,
    cityCode: "JKT",
    employmentStatus: "employee",
    industry: "Tech / Software / SaaS",
    monthlyIncome: 10_000_000,
    totalSavings: 10_000_000,
    website: "https://spam.example",
  });
  assert.equal(bot.ok, false);
  if (!bot.ok) assert.equal(bot.isBot, true);
});

test("calculateHybridBenchmark follows w = min(1, N/50) for N=0, N=25, N>=50", () => {
  const user = { age: 25, cityCode: "BDG", monthlyIncome: 15_000_000, totalSavings: 60_000_000 };

  const coldStart = calculateHybridBenchmark(user, bandung, []);
  assert.equal(coldStart.sampleCount, 0);
  assert.equal(coldStart.crowdWeight, 0);
  assert.equal(coldStart.crowdPercentile, null);
  assert.equal(coldStart.incomePercentile, coldStart.baselinePercentile);
  assert.equal(coldStart.histogram.length, 12);
  assert.equal(coldStart.histogram.filter((b) => b.isUserBucket).length, 1);
  assert.equal(coldStart.satiricalCopy.includes("—"), false);

  const makePeer = (i: number, income: number): SubmissionRecord => ({
    id: `peer-${i}`,
    sessionToken: `tok-${i}`,
    age: 25,
    cityCode: "BDG",
    employmentStatus: "employee",
    industry: "Tech / Software / SaaS",
    roleTitle: "",
    monthlyIncome: income,
    totalSavings: 20_000_000,
    incomeSourceNote: "",
    ipHash: "h",
    isOutlier: false,
    isApproved: true,
    createdAt: "2026-01-01T00:00:00Z",
  });

  // 25 peers all earning 30M -> crowd percentile = 0 (clamped 1), w = 0.5
  const twentyFive = Array.from({ length: 25 }, (_, i) => makePeer(i, 30_000_000));
  const halfBlend = calculateHybridBenchmark(user, bandung, twentyFive);
  assert.equal(halfBlend.crowdWeight, 0.5);
  assert.ok(halfBlend.incomePercentile < coldStart.baselinePercentile);

  // 60 peers all earning 5M -> crowd percentile = 99, w = 1.0
  const sixty = Array.from({ length: 60 }, (_, i) => makePeer(i, 5_000_000));
  const fullCrowd = calculateHybridBenchmark(user, bandung, sixty);
  assert.equal(fullCrowd.crowdWeight, 1);
  assert.equal(fullCrowd.incomePercentile, 99);
});

test("selectEnvyFeed filters by age <= user, 1.8x..6x income, and locks private details", () => {
  const user = { id: "u1", age: 26, monthlyIncome: 8_000_000 };
  const locked = selectEnvyFeed(user, SEED_SUBMISSIONS, cityMap, false);
  assert.ok(locked.length > 0 && locked.length <= 8);
  for (const item of locked) {
    assert.ok(item.age <= user.age);
    assert.ok(item.monthlyIncome >= user.monthlyIncome * 1.8);
    assert.ok(item.monthlyIncome <= user.monthlyIncome * 6);
    assert.equal(item.isUnlocked, false);
    assert.equal(item.careerJumpSummary, undefined);
  }

  const unlocked = selectEnvyFeed(user, SEED_SUBMISSIONS, cityMap, true);
  assert.equal(unlocked[0]?.isUnlocked, true);
  assert.ok(unlocked[0]?.roleTitle);
});

test("currency formatters, daily IP hash, and webhook HMAC verification", () => {
  assert.equal(formatRupiah(8_500_000), "Rp 8.500.000");
  assert.equal(parseRupiahInput("Rp 8.500.000"), 8_500_000);
  assert.equal(formatCompactIdr(26_000_000), "Rp 26 jt");

  const d1 = new Date("2026-06-01T10:00:00Z");
  const d2 = new Date("2026-06-02T10:00:00Z");
  assert.equal(hashIpDaily("1.2.3.4", d1), hashIpDaily("1.2.3.4", d1));
  assert.notEqual(hashIpDaily("1.2.3.4", d1), hashIpDaily("1.2.3.4", d2));

  const sig = signWebhookPayload("US-ORDER-1", "paid");
  assert.equal(verifyWebhookSignature("US-ORDER-1", "paid", sig), true);
  assert.equal(verifyWebhookSignature("US-ORDER-1", "failed", sig), false);
  assert.equal(verifyWebhookSignature("US-ORDER-1", "paid", "deadbeef"), false);

  // Sanity check Jakarta baseline exists
  assert.ok(jakarta.umrAmount > 5_000_000);
});
