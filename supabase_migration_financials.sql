-- Run this in Supabase SQL Editor to add the new financial columns
ALTER TABLE player_financials ADD COLUMN IF NOT EXISTS roi DECIMAL(8,4) DEFAULT 0;
ALTER TABLE player_financials ADD COLUMN IF NOT EXISTS bbz_share DECIMAL(5,2) DEFAULT 50;
