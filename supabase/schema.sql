-- UmurSegitu.id Production Schema (Supabase / PostgreSQL)
-- Mirrors PRD Section 7 with Row Level Security enabled on submissions.

CREATE TABLE IF NOT EXISTS regional_baselines (
  city_code VARCHAR(10) PRIMARY KEY,
  city_name VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  umr_amount BIGINT NOT NULL,
  median_multiplier NUMERIC(4,2) DEFAULT 1.15,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  age SMALLINT NOT NULL CHECK (age >= 18 AND age <= 60),
  city_code VARCHAR(10) REFERENCES regional_baselines(city_code),
  employment_status VARCHAR(30) NOT NULL,
  industry VARCHAR(60) NOT NULL,
  role_title VARCHAR(80),
  monthly_income BIGINT NOT NULL CHECK (monthly_income >= 0),
  total_savings BIGINT NOT NULL CHECK (total_savings >= 0),
  income_source_note TEXT,
  ip_hash VARCHAR(64) NOT NULL,
  is_outlier BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_segment
  ON submissions (age, city_code, is_approved, is_outlier);

CREATE INDEX IF NOT EXISTS idx_submissions_envy
  ON submissions (age, monthly_income DESC)
  WHERE is_approved = TRUE AND is_outlier = FALSE;

CREATE TABLE IF NOT EXISTS playbooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  age_min SMALLINT NOT NULL,
  age_max SMALLINT NOT NULL,
  industry_tag VARCHAR(60),
  teaser_summary TEXT NOT NULL,
  full_content_json JSONB NOT NULL,
  price_idr INTEGER NOT NULL DEFAULT 29000,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id VARCHAR(100) UNIQUE NOT NULL,
  session_token UUID REFERENCES submissions(session_token),
  buyer_email VARCHAR(255),
  playbook_id UUID REFERENCES playbooks(id),
  amount_idr INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  payment_method VARCHAR(30),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: block public SELECT on raw submissions to prevent scraping
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE playbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE regional_baselines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read regional baselines"
  ON regional_baselines FOR SELECT
  USING (true);
