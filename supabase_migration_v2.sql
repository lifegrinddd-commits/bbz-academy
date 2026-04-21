-- Run in Supabase SQL Editor

-- Financial data for coaches/alphas (same formula as players)
CREATE TABLE IF NOT EXISTS coach_financials (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid references coaches(id) on delete cascade unique,
  games_per_year integer default 0,
  abi decimal(10,2) default 0,
  roi decimal(8,4) default 0,
  bbz_share decimal(5,2) default 50,
  coaching_fee decimal(12,2) default 0,
  updated_at timestamptz default now()
);

ALTER TABLE coach_financials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all for coach_financials" ON coach_financials FOR ALL USING (true);

-- Also add roi + bbz_share to player_financials if not already done
ALTER TABLE player_financials ADD COLUMN IF NOT EXISTS roi DECIMAL(8,4) DEFAULT 0;
ALTER TABLE player_financials ADD COLUMN IF NOT EXISTS bbz_share DECIMAL(5,2) DEFAULT 50;
