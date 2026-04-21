import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useData } from '../context/DataContext'
import PlayerProfile from '../components/profile/PlayerProfile'

function calcFin(f) {
  const games = parseFloat(f?.games_per_year) || 0
  const abi = parseFloat(f?.abi) || 0
  const roi = parseFloat(f?.roi) || 0
  const bbzShare = parseFloat(f?.bbz_share) ?? 50
  const coachingFee = parseFloat(f?.coaching_fee) || 0
  const gross = games * abi * (roi / 100)
  const bbzGross = gross * (bbzShare / 100)
  const netToBBZ = bbzGross - coachingFee
  return { games, abi, roi, bbzShare, coachingFee, gross, bbzGross, netToBBZ }
}

export default function Financials() {
  const { coaches, players, financials, coachFinancials } = useData()
  const [sortKey, setSortKey] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [selectedPlayer, setSelectedPlayer] = useState(null)

  const getFin = (pid) => financials.find(f => f.player_id === pid) || {}
  const getCoachFin = (cid) => coachFinancials?.find(f => f.coach_id === cid) || {}

  const allPlayers = useMemo(() => players.map(p => {
    const f = getFin(p.id)
    const c = calcFin(f)
    return { ...p, ...f, ...c }
  }), [players, financials])

  // Coaches/alphas who have their own playing stats (depth >= 2)
  const allCoachParticipants = useMemo(() => {
    const getDepth = (coach) => {
      let d = 0, c = coach
      while (c.parent_id) { d++; c = coaches.find(x => x.id === c.parent_id) || { parent_id: null } }
      return d
    }
    return coaches.filter(c => c.parent_id && getDepth(c) >= 2).map(c => {
      const f = getCoachFin(c.id)
      const calc = calcFin(f)
      return { ...c, ...f, ...calc, _isCoach: true }
    }).filter(c => c.games > 0 || c.abi > 0)
  }, [coaches, coachFinancials])

  const totals = useMemo(() => {
    const all = [...allPlayers, ...allCoachParticipants]
    return {
      gross: all.reduce((s, p) => s + p.gross, 0),
      bbzGross: all.reduce((s, p) => s + p.bbzGross, 0),
      coaching_fee: all.reduce((s, p) => s + p.coachingFee, 0),
      netToBBZ: all.reduce((s, p) => s + p.netToBBZ, 0),
      games: all.reduce((s, p) => s + p.games, 0),
      avgAbi: (() => {
        const withAbi = all.filter(p => p.abi > 0)
        return withAbi.length ? withAbi.reduce((s, p) => s + p.abi, 0) / withAbi.length : 0
      })(),
    }
  }, [allPlayers, allCoachParticipants])

  // Only show coaches that have at least one player (direct or via hierarchy)
  const byCoach = useMemo(() => coaches.filter(c => c.parent_id).map(coach => {
    const cp = allPlayers.filter(p => p.coach_id === coach.id)
    if (cp.length === 0) return null
    return {
      coach,
      count: cp.length,
      gross: cp.reduce((s, p) => s + p.gross, 0),
      bbzGross: cp.reduce((s, p) => s + p.bbzGross, 0),
      coachingFee: cp.reduce((s, p) => s + p.coachingFee, 0),
      netToBBZ: cp.reduce((s, p) => s + p.netToBBZ, 0),
    }
  }).filter(Boolean), [coaches, allPlayers])

  const sorted = useMemo(() => {
    return [...allPlayers].sort((a, b) => {
      const av = a[sortKey] ?? '', bv = b[sortKey] ?? ''
      const cmp = typeof av === 'string' ? av.localeCompare(bv) : (av - bv)
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [allPlayers, sortKey, sortDir])

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const fmt = (n) => '$' + (parseFloat(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
  const fmtPct = (n) => (parseFloat(n) || 0).toFixed(1) + '%'

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4" style={{ marginBottom: 24 }}>
          {[
            { label: 'Total Gross Profit', value: fmt(totals.gross), sub: 'All players combined', color: '#888' },
            { label: 'Total BBZ Gross', value: fmt(totals.bbzGross), sub: 'Before coaching fees', color: '#4CD9A8' },
            { label: 'Total Coaching Fees', value: fmt(totals.coaching_fee), sub: '', color: '#E74C3C' },
            { label: 'Net to BBZ', value: fmt(totals.netToBBZ), sub: 'BBZ gross − fees', color: totals.netToBBZ >= 0 ? '#4CD9A8' : '#E74C3C' },
            { label: 'Total Games / Year', value: totals.games.toLocaleString(), sub: '', color: '#888' },
            { label: 'Average ABI', value: `$${(totals.avgAbi || 0).toFixed(2)}`, sub: '', color: '#888' },
          ].map(({ label, value, sub, color }) => (
            <div key={label} style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 10, padding: '16px 20px' }}>
              <div style={{ fontSize: 11, color: '#888', fontFamily: 'Oswald', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
              <div style={{ fontFamily: 'Oswald', fontSize: 26, color }}>{value}</div>
              {sub && <div style={{ fontSize: 11, color: '#555', marginTop: 2 }}>{sub}</div>}
            </div>
          ))}
        </div>

        {/* By Coach */}
        <section style={{ marginBottom: 32 }}>
          <h2 style={{ fontFamily: 'Oswald', fontSize: 18, color: '#D4A843', marginBottom: 12, letterSpacing: 1 }}>BY COACH / ALPHA</h2>
          <div style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 10, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#111', borderBottom: '1px solid #2A2A2A' }}>
                  {['Coach', 'Players', 'Gross Profit', 'BBZ Gross', 'Fees', 'Net to BBZ'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: h === 'Coach' ? 'left' : 'right', fontFamily: 'Oswald', fontSize: 12, color: '#888', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {byCoach.map(row => (
                  <tr key={row.coach.id} style={{ borderBottom: '1px solid #1E1E1E' }}>
                    <td style={{ padding: '10px 16px' }}>
                      <div className="flex items-center gap-2">
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: row.coach.color || '#4CD9A8' }} />
                        <span style={{ color: '#E8E8E8' }}>{row.coach.name}</span>
                        <span style={{ fontSize: 10, color: '#555' }}>{row.coach.role}</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', color: '#888' }}>{row.count}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', color: '#888' }}>{fmt(row.gross)}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', color: '#4CD9A8' }}>{fmt(row.bbzGross)}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', color: '#E74C3C' }}>{fmt(row.coachingFee)}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', color: row.netToBBZ >= 0 ? '#4CD9A8' : '#E74C3C', fontWeight: 600 }}>{fmt(row.netToBBZ)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bar chart */}
        {byCoach.length > 0 && (
          <section style={{ marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'Oswald', fontSize: 18, color: '#D4A843', marginBottom: 12, letterSpacing: 1 }}>NET TO BBZ BY COACH</h2>
            <div style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 10, padding: '20px 16px' }}>
              <ResponsiveContainer width="100%" height={byCoach.length * 50 + 40}>
                <BarChart data={byCoach.map(r => ({ name: r.coach.name, net: r.netToBBZ, color: r.coach.color }))} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <XAxis type="number" tick={{ fill: '#666', fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#888', fontSize: 12 }} width={80} />
                  <Tooltip formatter={(v) => [fmt(v), 'Net to BBZ']} contentStyle={{ background: '#1A1A1A', border: '1px solid #2A2A2A', color: '#E8E8E8' }} />
                  <Bar dataKey="net" radius={[0, 4, 4, 0]}>
                    {byCoach.map((r, i) => <Cell key={i} fill={r.coach.color || '#4CD9A8'} fillOpacity={0.8} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {/* Alpha / Coach own playing stats */}
        {allCoachParticipants.length > 0 && (
          <section style={{ marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'Oswald', fontSize: 18, color: '#D4A843', marginBottom: 12, letterSpacing: 1 }}>ALPHAS & COACHES (OWN PLAY)</h2>
            <div style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 10, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#111', borderBottom: '1px solid #2A2A2A' }}>
                    {['Name', 'Role', 'Games/yr', 'ABI', 'ROI', 'BBZ%', 'Gross', 'BBZ Gross', 'Net to BBZ'].map(h => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: h === 'Name' || h === 'Role' ? 'left' : 'right', fontFamily: 'Oswald', fontSize: 12, color: '#888', letterSpacing: 1, fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allCoachParticipants.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #1E1E1E' }}>
                      <td style={{ padding: '10px 14px' }}>
                        <div className="flex items-center gap-2">
                          <div style={{ width: 7, height: 7, borderRadius: '50%', background: c.color || '#4CD9A8', flexShrink: 0 }} />
                          <span style={{ color: '#E8E8E8' }}>{c.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px', color: '#D4A843', fontSize: 11, fontFamily: 'Oswald', letterSpacing: 1 }}>{c.role}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#888' }}>{(c.games || 0).toLocaleString()}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#888' }}>${(c.abi || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#888' }}>{fmtPct(c.roi)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#D4A843' }}>{(c.bbzShare || 0).toFixed(0)}%</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#888' }}>{fmt(c.gross)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#4CD9A8' }}>{fmt(c.bbzGross)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: c.netToBBZ >= 0 ? '#4CD9A8' : '#E74C3C', fontWeight: 600 }}>{fmt(c.netToBBZ)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* All Players table */}
        <section>
          <h2 style={{ fontFamily: 'Oswald', fontSize: 18, color: '#D4A843', marginBottom: 12, letterSpacing: 1 }}>ALL PLAYERS</h2>
          <div style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 10, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#111', borderBottom: '1px solid #2A2A2A' }}>
                  {[
                    { key: 'name', label: 'Player' },
                    { key: 'stake_level', label: 'Stake' },
                    { key: 'games', label: 'Games/yr' },
                    { key: 'abi', label: 'ABI' },
                    { key: 'roi', label: 'ROI' },
                    { key: 'bbzShare', label: 'BBZ%' },
                    { key: 'gross', label: 'Gross' },
                    { key: 'bbzGross', label: 'BBZ Gross' },
                    { key: 'netToBBZ', label: 'Net to BBZ' },
                  ].map(({ key, label }) => (
                    <th key={key} onClick={() => toggleSort(key)} style={{ padding: '10px 14px', textAlign: key === 'name' || key === 'stake_level' ? 'left' : 'right', fontFamily: 'Oswald', fontSize: 12, color: sortKey === key ? '#4CD9A8' : '#888', letterSpacing: 1, fontWeight: 500, cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}>
                      {label} {sortKey === key ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map(p => {
                  const coach = coaches.find(c => c.id === p.coach_id)
                  const statusColor = { active: '#4CD9A8', flagged: '#E74C3C', attention: '#D4A843', inactive: '#888' }[p.status] || '#888'
                  return (
                    <tr key={p.id} onClick={() => setSelectedPlayer(p)}
                      style={{ borderBottom: '1px solid #1E1E1E', cursor: 'pointer' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#222'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '10px 14px' }}>
                        <div className="flex items-center gap-2">
                          <div style={{ width: 7, height: 7, borderRadius: '50%', background: statusColor, flexShrink: 0 }} />
                          <span style={{ color: '#E8E8E8' }}>{p.name}</span>
                          <span style={{ fontSize: 10, color: '#555' }}>{coach?.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px', color: '#888' }}>{p.stake_level || '—'}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#888' }}>{(p.games || 0).toLocaleString()}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#888' }}>${(p.abi || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#888' }}>{fmtPct(p.roi)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#D4A843' }}>{(p.bbzShare || 0).toFixed(0)}%</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#888' }}>{fmt(p.gross)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: '#4CD9A8' }}>{fmt(p.bbzGross)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', color: p.netToBBZ >= 0 ? '#4CD9A8' : '#E74C3C', fontWeight: 600 }}>{fmt(p.netToBBZ)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Slide-out panel */}
      <div style={{ width: selectedPlayer ? 400 : 0, transition: 'width 0.3s ease', overflow: 'hidden', borderLeft: '1px solid #2A2A2A', flexShrink: 0 }}>
        {selectedPlayer && <PlayerProfile key={selectedPlayer.id} player={selectedPlayer} onClose={() => setSelectedPlayer(null)} />}
      </div>
    </div>
  )
}
