export type EmploymentStatus = "employee" | "freelance" | "business" | "student";

export interface RegionalBaseline {
  cityCode: string;
  cityName: string;
  province: string;
  umrAmount: number;
  medianMultiplier: number;
  popular?: boolean;
}

export interface SubmissionRecord {
  id: string;
  sessionToken: string;
  age: number;
  cityCode: string;
  employmentStatus: EmploymentStatus;
  industry: string;
  roleTitle: string;
  monthlyIncome: number;
  totalSavings: number;
  incomeSourceNote: string;
  ipHash: string;
  isOutlier: boolean;
  isApproved: boolean;
  isCuratedSeed?: boolean;
  careerJumpSummary?: string;
  coreSkills?: string[];
  sideIncomeDetail?: string;
  createdAt: string;
}

export interface PlaybookCase {
  id: string;
  age: number;
  cityName: string;
  industry: string;
  roleTitle: string;
  monthlyIncome: number;
  totalSavings: number;
  employmentStatus: EmploymentStatus;
  salaryTimeline: { yearLabel: string; role: string; monthlyIdr: string }[];
  coreSkills: string[];
  sideIncomeDetail: string;
  keyTurningPoint: string;
}

export interface Playbook {
  id: string;
  slug: string;
  title: string;
  ageMin: number;
  ageMax: number;
  industryTag: string;
  teaserSummary: string;
  priceIdr: number;
  isPublished: boolean;
  cases: PlaybookCase[];
}

export type TransactionStatus = "pending" | "paid" | "expired" | "failed";

export interface TransactionRecord {
  id: string;
  orderId: string;
  sessionToken: string;
  buyerEmail?: string;
  playbookId: string;
  playbookSlug: string;
  amountIdr: number;
  status: TransactionStatus;
  paymentMethod: "qris";
  qrisPayload: string;
  paidAt?: string;
  createdAt: string;
}

export interface HistogramBucket {
  index: number;
  minIncome: number;
  maxIncome: number;
  label: string;
  density: number;
  isUserBucket: boolean;
}

export interface EnvyProfile {
  id: string;
  age: number;
  cityName: string;
  industry: string;
  employmentStatus: EmploymentStatus;
  monthlyIncome: number;
  ratioToUser: number;
  isUnlocked: boolean;
  roleTitle?: string;
  careerJumpSummary?: string;
  coreSkills?: string[];
  sideIncomeDetail?: string;
}

export interface AffiliateSlot {
  category: "upskilling" | "investment" | "career";
  label: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  disclosure: string;
}

export interface BenchmarkResult {
  sessionToken: string;
  age: number;
  cityCode: string;
  cityName: string;
  province: string;
  umrAmount: number;
  employmentStatus: EmploymentStatus;
  industry: string;
  roleTitle: string;
  monthlyIncome: number;
  totalSavings: number;
  isOutlier: boolean;
  incomePercentile: number; // 1..99 (higher = richer than X% peers)
  savingsPercentile: number; // 1..99
  isAboveMedian: boolean;
  headlineBadge: string; // e.g. "TOP 18%" or "BAWAH 64%"
  realitySentence: string;
  satiricalCopy: string;
  sampleCount: number;
  crowdWeight: number; // 0..1
  baselinePercentile: number;
  crowdPercentile: number | null;
  histogram: HistogramBucket[];
  envyFeed: EnvyProfile[];
  unlockedPlaybookSlugs: string[];
  recommendedPlaybook: {
    id: string;
    slug: string;
    title: string;
    priceIdr: number;
    caseCount: number;
    teaserSummary: string;
  };
  affiliateSlot: AffiliateSlot;
  createdAt: string;
}

export interface TickerPreview {
  id: string;
  age: number;
  cityName: string;
  industry: string;
  monthlyIncome: number;
  isCurated: boolean;
}
