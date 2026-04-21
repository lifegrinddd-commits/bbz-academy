-- BBZ Academy Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================
-- COACHES TABLE
-- ============================================
create table coaches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text default 'Coach',
  parent_id uuid references coaches(id) on delete set null,
  specialty text,
  discord text,
  color text default '#4CD9A8',
  created_at timestamptz default now()
);

-- ============================================
-- PLAYERS TABLE
-- ============================================
create table players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  coach_id uuid references coaches(id) on delete set null,
  bio text,
  status text default 'active' check (status in ('active', 'flagged', 'attention', 'inactive')),
  stake_level text,
  discord text,
  date_joined date default current_date,
  created_at timestamptz default now()
);

-- ============================================
-- PLAYER FINANCIALS TABLE
-- ============================================
create table player_financials (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references players(id) on delete cascade unique,
  games_per_year integer default 0,
  abi decimal(10,2) default 0,
  expected_profit decimal(12,2) default 0,
  rakeback decimal(12,2) default 0,
  coaching_fee decimal(12,2) default 0,
  updated_at timestamptz default now()
);

-- ============================================
-- NOTES TABLE
-- ============================================
create table notes (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references players(id) on delete cascade,
  content text not null,
  type text default 'general' check (type in ('general', 'flag', 'study')),
  created_at timestamptz default now()
);

-- ============================================
-- STUDY PLANS TABLE
-- ============================================
create table study_plans (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references players(id) on delete cascade,
  task text not null,
  completed boolean default false,
  created_at timestamptz default now()
);

-- ============================================
-- ROW LEVEL SECURITY (disable for now — enable auth later)
-- ============================================
alter table coaches enable row level security;
alter table players enable row level security;
alter table player_financials enable row level security;
alter table notes enable row level security;
alter table study_plans enable row level security;

-- Allow all access for authenticated users
create policy "Allow all for authenticated" on coaches for all using (true);
create policy "Allow all for authenticated" on players for all using (true);
create policy "Allow all for authenticated" on player_financials for all using (true);
create policy "Allow all for authenticated" on notes for all using (true);
create policy "Allow all for authenticated" on study_plans for all using (true);

-- ============================================
-- SAMPLE DATA
-- ============================================

-- Head coach (no parent_id)
insert into coaches (name, role, color) values ('You / BBZ Head', 'Head Coach', '#4CD9A8') returning id;

-- Get the head id for reference — run this after the above insert, replacing the UUID below
-- Or run the full block in one transaction:

do $$
declare
  head_id uuid;
  coach1_id uuid;
  coach2_id uuid;
  coach3_id uuid;
  p1 uuid; p2 uuid; p3 uuid; p4 uuid; p5 uuid; p6 uuid; p7 uuid; p8 uuid;
begin
  select id into head_id from coaches where role = 'Head Coach' limit 1;

  insert into coaches (name, role, parent_id, specialty, color)
  values ('Marcus T.', 'Coach', head_id, 'MTT', '#4CD9A8') returning id into coach1_id;

  insert into coaches (name, role, parent_id, specialty, color)
  values ('Sarah K.', 'Sub-Manager', head_id, 'Cash Game', '#D4A843') returning id into coach2_id;

  insert into coaches (name, role, parent_id, specialty, color)
  values ('Dani R.', 'Coach', head_id, 'Spin & Go', '#9B59B6') returning id into coach3_id;

  -- Coach 1 players
  insert into players (name, coach_id, status, stake_level, discord, date_joined, bio)
  values ('Phil_Beast', coach1_id, 'active', '$22-$55', 'phil_beast#4421', '2024-03-15', 'Strong MTT player, working on ICM spots near bubbles.') returning id into p1;

  insert into players (name, coach_id, status, stake_level, discord, date_joined, bio)
  values ('NightOwlMTT', coach1_id, 'active', '$11-$22', 'nightowl#7701', '2024-06-01', 'Consistent volume player. Needs work on 3-bet ranges.') returning id into p2;

  insert into players (name, coach_id, status, stake_level, discord, date_joined, bio)
  values ('GrindKing99', coach1_id, 'attention', '$5-$11', 'grindking#1122', '2024-09-20', 'Volume has dropped lately. Flagged for check-in.') returning id into p3;

  -- Coach 2 players
  insert into players (name, coach_id, status, stake_level, discord, date_joined, bio)
  values ('CashFlowJoe', coach2_id, 'active', '$1/$2 Live', 'cashjoe#0055', '2023-11-10', 'Live cash specialist transitioning to online.') returning id into p4;

  insert into players (name, coach_id, status, stake_level, discord, date_joined, bio)
  values ('QueenOfSpades', coach2_id, 'active', '$0.5/$1', 'queen_spades#8833', '2024-01-22', 'Excellent fundamentals. Ready to move up.') returning id into p5;

  insert into players (name, coach_id, status, stake_level, discord, date_joined, bio)
  values ('BrokenClock', coach2_id, 'flagged', '$0.25/$0.50', 'brokenclock#3399', '2024-08-05', 'Tilt issues. On warning. Review at end of month.') returning id into p6;

  -- Coach 3 players
  insert into players (name, coach_id, status, stake_level, discord, date_joined, bio)
  values ('SpinDoctor', coach3_id, 'active', '$7 Spins', 'spindoc#6677', '2024-04-12', 'Crushing $7s consistently. Prepping for $15 move.') returning id into p7;

  insert into players (name, coach_id, status, stake_level, discord, date_joined, bio)
  values ('FoldEquity', coach3_id, 'inactive', '$3 Spins', 'foldequity#2200', '2023-07-18', 'Took a break from poker. Status under review.') returning id into p8;

  -- Financials
  insert into player_financials (player_id, games_per_year, abi, expected_profit, rakeback, coaching_fee)
  values
    (p1, 800, 33.00, 12000, 2400, 3000),
    (p2, 1200, 16.50, 8500, 3200, 2000),
    (p3, 600, 8.00, 3200, 1100, 1200),
    (p4, 400, 150.00, 18000, 1500, 4000),
    (p5, 900, 50.00, 14000, 2800, 2500),
    (p6, 500, 25.00, 1200, 800, 1500),
    (p7, 2000, 7.00, 9500, 4200, 2200),
    (p8, 0, 3.00, 0, 0, 0);

  -- Sample notes
  insert into notes (player_id, content, type) values
    (p1, 'Great session review today — identified major leak in BB defense.', 'general'),
    (p1, 'Moving up to $55 after 30-day results review.', 'study'),
    (p3, 'Volume dropped below 100 games this month. Needs follow-up call.', 'flag'),
    (p6, 'Third tilt-off in a row. On formal warning. Coach Sarah reviewing.', 'flag'),
    (p5, 'Excellent progress on 3-bet range construction.', 'general');

  -- Sample study plan tasks
  insert into study_plans (player_id, task, completed) values
    (p1, 'Complete ICM module in training site', true),
    (p1, 'Review 3-bet ranges vs BTN open', false),
    (p1, 'Submit 2 hand histories for coaching review', false),
    (p2, 'Watch preflop solver video series', true),
    (p2, 'Practice HUD setup and tracking', false),
    (p5, 'Review bet sizing in multiway pots', false),
    (p7, 'Complete Spin & Go ICM masterclass', true),
    (p7, 'Play 500-game sample at $15 level', false);
end $$;
