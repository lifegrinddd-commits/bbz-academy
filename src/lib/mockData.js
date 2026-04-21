// Demo data — previewed before Supabase is connected
export const MOCK_COACHES = [
  { id: 'head', name: 'You / BBZ Head', role: 'Head Coach', parent_id: null, specialty: null, discord: null, color: '#4CD9A8', created_at: '2024-01-01' },
  { id: 'c1', name: 'Marcus T.', role: 'Head Coach', parent_id: 'head', specialty: 'MTT', discord: 'marcust#4421', color: '#4CD9A8', created_at: '2024-01-02' },
  { id: 'c2', name: 'Sarah K.', role: 'Head Coach', parent_id: 'head', specialty: 'Cash Game', discord: 'sarahk#8833', color: '#D4A843', created_at: '2024-01-03' },
  { id: 'c3', name: 'Dani R.', role: 'Head Coach', parent_id: 'head', specialty: 'Spin & Go', discord: 'danir#6677', color: '#9B59B6', created_at: '2024-01-04' },
  // Alphas (depth 2 — these play AND coach)
  { id: 'a1', name: 'AlphaKing', role: 'Alpha', parent_id: 'c1', specialty: 'MTT', discord: 'alphaking#0001', color: '#4CD9A8', created_at: '2024-02-01' },
  { id: 'a2', name: 'CashAlpha', role: 'Alpha', parent_id: 'c2', specialty: 'Cash', discord: 'cashalpha#0002', color: '#D4A843', created_at: '2024-02-02' },
]

export const MOCK_PLAYERS = [
  { id: 'p1', name: 'Phil_Beast', coach_id: 'a1', status: 'active', stake_level: '$22-$55', discord: 'phil_beast#4421', date_joined: '2024-03-15', bio: 'Strong MTT player, working on ICM spots near bubbles.', created_at: '2024-03-15' },
  { id: 'p2', name: 'NightOwlMTT', coach_id: 'a1', status: 'active', stake_level: '$11-$22', discord: 'nightowl#7701', date_joined: '2024-06-01', bio: 'Consistent volume player. Needs work on 3-bet ranges.', created_at: '2024-06-01' },
  { id: 'p3', name: 'GrindKing99', coach_id: 'c1', status: 'attention', stake_level: '$5-$11', discord: 'grindking#1122', date_joined: '2024-09-20', bio: 'Volume has dropped lately. Flagged for check-in.', created_at: '2024-09-20' },
  { id: 'p4', name: 'CashFlowJoe', coach_id: 'a2', status: 'active', stake_level: '$1/$2 Live', discord: 'cashjoe#0055', date_joined: '2023-11-10', bio: 'Live cash specialist transitioning to online.', created_at: '2023-11-10' },
  { id: 'p5', name: 'QueenOfSpades', coach_id: 'a2', status: 'active', stake_level: '$0.5/$1', discord: 'queen_spades#8833', date_joined: '2024-01-22', bio: 'Excellent fundamentals. Ready to move up.', created_at: '2024-01-22' },
  { id: 'p6', name: 'BrokenClock', coach_id: 'c2', status: 'flagged', stake_level: '$0.25/$0.50', discord: 'brokenclock#3399', date_joined: '2024-08-05', bio: 'Tilt issues. On warning.', created_at: '2024-08-05' },
  { id: 'p7', name: 'SpinDoctor', coach_id: 'c3', status: 'active', stake_level: '$7 Spins', discord: 'spindoc#6677', date_joined: '2024-04-12', bio: 'Crushing $7s. Prepping for $15 move.', created_at: '2024-04-12' },
  { id: 'p8', name: 'FoldEquity', coach_id: 'c3', status: 'inactive', stake_level: '$3 Spins', discord: 'foldequity#2200', date_joined: '2023-07-18', bio: 'Took a break from poker.', created_at: '2023-07-18' },
]

export const MOCK_FINANCIALS = [
  { id: 'f1', player_id: 'p1', games_per_year: 800, abi: 33, roi: 4.5, bbz_share: 50, coaching_fee: 3000, updated_at: '2024-01-01' },
  { id: 'f2', player_id: 'p2', games_per_year: 1200, abi: 16.5, roi: 5.2, bbz_share: 50, coaching_fee: 2000, updated_at: '2024-01-01' },
  { id: 'f3', player_id: 'p3', games_per_year: 600, abi: 8, roi: 3.1, bbz_share: 50, coaching_fee: 1200, updated_at: '2024-01-01' },
  { id: 'f4', player_id: 'p4', games_per_year: 400, abi: 150, roi: 6.0, bbz_share: 30, coaching_fee: 4000, updated_at: '2024-01-01' },
  { id: 'f5', player_id: 'p5', games_per_year: 900, abi: 50, roi: 5.8, bbz_share: 50, coaching_fee: 2500, updated_at: '2024-01-01' },
  { id: 'f6', player_id: 'p6', games_per_year: 500, abi: 25, roi: 1.2, bbz_share: 20, coaching_fee: 1500, updated_at: '2024-01-01' },
  { id: 'f7', player_id: 'p7', games_per_year: 2000, abi: 7, roi: 8.5, bbz_share: 50, coaching_fee: 2200, updated_at: '2024-01-01' },
  { id: 'f8', player_id: 'p8', games_per_year: 0, abi: 3, roi: 0, bbz_share: 50, coaching_fee: 0, updated_at: '2024-01-01' },
]

// Alpha/coach own playing stats (depth >= 2 only)
export const MOCK_COACH_FINANCIALS = [
  { id: 'cf1', coach_id: 'a1', games_per_year: 1500, abi: 55, roi: 6.2, bbz_share: 40, coaching_fee: 0, updated_at: '2024-01-01' },
  { id: 'cf2', coach_id: 'a2', games_per_year: 800, abi: 100, roi: 5.5, bbz_share: 40, coaching_fee: 0, updated_at: '2024-01-01' },
]
