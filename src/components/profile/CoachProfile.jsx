import { useState, useEffect } from 'react'
import { X, Trash2 } from 'lucide-react'
import { useData } from '../../context/DataContext'

export default function CoachProfile({ coach, depth, onClose, onPlayerClick }) {
  const { coaches, players, updateCoach, deleteCoach, updateCoachFinancials, getCoachFinancials } = useData()
  const [tab, setTab] = useState('overview')
  const [form, setForm] = useState({ ...coach })
  const [fin, setFin] = useState({ games_per_year: 0, abi: 0, roi: 0, bbz_share: 50, coaching_fee: 0 })
  const [saving, setSaving] = useState(false)

  const coachPlayers = players.filter(p => p.coach_id === coach.id)
  const hasFinancials = depth >= 2  // Head coaches excluded; alphas and below get financials

  useEffect(() => {
    setForm({ ...coach })
    if (hasFinancials) {
      const f = getCoachFinancials(coach.id)
      if (f) setFin({ games_per_year: f.games_per_year || 0, abi: f.abi || 0, roi: f.roi || 0, bbz_share: f.bbz_share ?? 50, coaching_fee: f.coaching_fee || 0 })
    }
    setTab('overview')
  }, [coach.id])

  const saveOverview = async () => {
    setSaving(true)
    try { await updateCoach(coach.id, { name: form.name, role: form.role, specialty: form.specialty, discord: form.discord, color: form.color }) }
    finally { setSaving(false) }
  }

  const saveFinancials = async () => {
    setSaving(true)
    try { await updateCoachFinancials(coach.id, fin) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (coachPlayers.length > 0) { alert('Reassign all players before deleting this coach.'); return }
    if (!confirm(`Delete ${coach.name}?`)) return
    await deleteCoach(coach.id)
    onClose()
  }

  // Calculations
  const games = parseFloat(fin.games_per_year) || 0
  const abi = parseFloat(fin.abi) || 0
  const roi = parseFloat(fin.roi) || 0
  const bbzShare = parseFloat(fin.bbz_share) || 0
  const coachingFee = parseFloat(fin.coaching_fee) || 0
  const gross = games * abi * (roi / 100)
  const bbzProfit = gross * (bbzShare / 100)
  const playerProfit = gross * ((100 - bbzShare) / 100)
  const netToBBZ = bbzProfit - coachingFee
  const fmt = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const tabs = hasFinancials ? ['overview', 'financials'] : ['overview']

  return (
    <div className="flex flex-col h-full" style={{ background: '#141414' }}>
      <div style={{ background: '#1A1A1A', borderBottom: '1px solid #2A2A2A', padding: '16px 20px' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: form.color || '#4CD9A8' }} />
            <h2 style={{ fontFamily: 'Oswald', fontSize: 22, margin: 0, color: '#E8E8E8' }}>{coach.name}</h2>
            <span style={{ fontSize: 11, color: '#888', fontFamily: 'Oswald', letterSpacing: 1 }}>{coach.role}</span>
          </div>
          <div className="flex gap-2">
            <button onClick={handleDelete} style={{ background: '#2A1A1A', border: '1px solid #E74C3C44', color: '#E74C3C', padding: '6px 10px', borderRadius: 6, cursor: 'pointer' }}>
              <Trash2 size={14} />
            </button>
            <button onClick={onClose} style={{ background: '#2A2A2A', border: '1px solid #3A3A3A', color: '#888', padding: '6px 10px', borderRadius: 6, cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {hasFinancials && (
          <div className="flex gap-0 mt-4">
            {tabs.map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                background: tab === t ? '#4CD9A8' : 'transparent',
                color: tab === t ? '#0D0D0D' : '#888',
                border: 'none', borderBottom: tab === t ? '2px solid #4CD9A8' : '2px solid transparent',
                padding: '8px 16px', cursor: 'pointer',
                fontFamily: 'Oswald', fontSize: 13, fontWeight: 600,
                letterSpacing: 1, textTransform: 'uppercase',
                borderRadius: tab === t ? '6px 6px 0 0' : 0,
              }}>
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto" style={{ padding: 20 }}>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label style={lbl}>Name</label>
                <input value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={inp} />
              </div>
              <div>
                <label style={lbl}>Role</label>
                <select value={form.role || 'Coach'} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} style={inp}>
                  <option>Head Coach</option>
                  <option>Sub-Manager</option>
                  <option>Coach</option>
                  <option>Alpha</option>
                  <option>Division Manager</option>
                  <option>Italy Management</option>
                  <option>Italy Alpha</option>
                  <option>Regional Manager</option>
                </select>
              </div>
              <div>
                <label style={lbl}>Specialty</label>
                <input value={form.specialty || ''} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))} style={inp} placeholder="MTT, Cash, Spin & Go..." />
              </div>
              <div>
                <label style={lbl}>Discord</label>
                <input value={form.discord || ''} onChange={e => setForm(f => ({ ...f, discord: e.target.value }))} style={inp} placeholder="username#0000" />
              </div>
            </div>

            <div>
              <label style={lbl}>Branch Color</label>
              <div className="flex items-center gap-3">
                <input type="color" value={form.color || '#4CD9A8'} onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                  style={{ width: 48, height: 36, borderRadius: 6, border: '1px solid #2A2A2A', background: 'none', cursor: 'pointer' }} />
                <input value={form.color || '#4CD9A8'} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} style={{ ...inp, flex: 1 }} />
              </div>
            </div>

            <button onClick={saveOverview} disabled={saving} style={saveBtn}>{saving ? 'Saving...' : 'Save Changes'}</button>

            <div style={{ borderTop: '1px solid #2A2A2A', paddingTop: 16, marginTop: 8 }}>
              <h3 style={{ fontFamily: 'Oswald', fontSize: 16, color: '#4CD9A8', margin: '0 0 12px' }}>
                Players ({coachPlayers.length})
              </h3>
              <div className="flex flex-col gap-2">
                {coachPlayers.map(p => (
                  <div key={p.id} onClick={() => onPlayerClick?.(p)}
                    style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = '#4CD9A844'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = '#2A2A2A'}>
                    <div className="flex items-center gap-2">
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: statusColor(p.status), flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: '#E8E8E8', fontWeight: 500 }}>{p.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span style={{ fontSize: 11, color: '#666' }}>{p.stake_level}</span>
                      <span style={{ fontSize: 10, color: '#4CD9A8', fontFamily: 'Oswald', letterSpacing: 1 }}>OPEN →</span>
                    </div>
                  </div>
                ))}
                {coachPlayers.length === 0 && <p style={{ color: '#555', fontSize: 13 }}>No players assigned.</p>}
              </div>
            </div>
          </div>
        )}

        {/* ── FINANCIALS (alphas/depth≥2 only) ── */}
        {tab === 'financials' && (
          <div className="flex flex-col gap-4">
            <div style={{ fontSize: 12, color: '#D4A843', fontFamily: 'Oswald', letterSpacing: 1, marginBottom: 4 }}>
              {coach.name}'s own playing stats
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label style={lbl}>Games Per Year</label>
                <input type="number" value={fin.games_per_year} onChange={e => setFin(f => ({ ...f, games_per_year: e.target.value }))} style={inp} placeholder="0" />
              </div>
              <div>
                <label style={lbl}>Avg Buy-in / ABI ($)</label>
                <input type="number" value={fin.abi} onChange={e => setFin(f => ({ ...f, abi: e.target.value }))} style={inp} placeholder="0.00" />
              </div>
              <div>
                <label style={lbl}>ROI (%)</label>
                <div style={{ position: 'relative' }}>
                  <input type="number" value={fin.roi} onChange={e => setFin(f => ({ ...f, roi: e.target.value }))} style={{ ...inp, paddingRight: 28 }} step="0.01" />
                  <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#555', fontSize: 13 }}>%</span>
                </div>
              </div>
              <div>
                <label style={lbl}>BBZ Share (%)</label>
                <div style={{ position: 'relative' }}>
                  <input type="number" value={fin.bbz_share} onChange={e => setFin(f => ({ ...f, bbz_share: e.target.value }))} style={{ ...inp, paddingRight: 28, borderColor: '#D4A84366' }} min="0" max="100" />
                  <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#D4A843', fontSize: 13 }}>%</span>
                </div>
                <div style={{ fontSize: 10, color: '#555', marginTop: 3 }}>{coach.name} keeps {(100 - bbzShare).toFixed(0)}%</div>
              </div>
            </div>

            <div>
              <label style={lbl}>Coaching Fee ($)</label>
              <input type="number" value={fin.coaching_fee} onChange={e => setFin(f => ({ ...f, coaching_fee: e.target.value }))} style={inp} placeholder="0.00" />
            </div>

            <div style={{ background: '#111', border: '1px solid #2A2A2A', borderRadius: 10, overflow: 'hidden' }}>
              <div style={row}><span style={rowLabel}>Gross Profit <small style={{ color: '#444' }}>(games × ABI × ROI)</small></span><span style={{ fontFamily: 'Oswald', fontSize: 15, color: '#E8E8E8' }}>{fmt(gross)}</span></div>
              <div style={row}><span style={rowLabel}>{coach.name}'s Cut ({(100 - bbzShare).toFixed(0)}%)</span><span style={{ fontFamily: 'Oswald', fontSize: 15, color: '#888' }}>{fmt(playerProfit)}</span></div>
              <div style={row}><span style={rowLabel}>BBZ Gross ({bbzShare.toFixed(0)}%)</span><span style={{ fontFamily: 'Oswald', fontSize: 15, color: '#4CD9A8' }}>{fmt(bbzProfit)}</span></div>
              <div style={row}><span style={rowLabel}>Coaching Fee</span><span style={{ fontFamily: 'Oswald', fontSize: 15, color: '#E74C3C' }}>−{fmt(coachingFee)}</span></div>
              <div style={{ padding: '12px 14px', background: '#1A2A1A', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'Oswald', fontSize: 13, color: '#4CD9A8', letterSpacing: 1 }}>NET TO BBZ</span>
                <span style={{ fontFamily: 'Oswald', fontSize: 22, color: netToBBZ >= 0 ? '#4CD9A8' : '#E74C3C' }}>{fmt(netToBBZ)}</span>
              </div>
            </div>

            <button onClick={saveFinancials} disabled={saving} style={saveBtn}>{saving ? 'Saving...' : 'Save Financials'}</button>
          </div>
        )}
      </div>
    </div>
  )
}

const statusColor = (s) => ({ active: '#4CD9A8', flagged: '#E74C3C', attention: '#D4A843', inactive: '#888' }[s] || '#888')
const lbl = { display: 'block', fontSize: 11, color: '#888', fontFamily: 'Oswald', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }
const inp = { width: '100%', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, padding: '8px 10px', color: '#E8E8E8', fontSize: 13, fontFamily: 'Montserrat', outline: 'none' }
const saveBtn = { background: '#4CD9A8', color: '#0D0D0D', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontFamily: 'Oswald', fontSize: 14, fontWeight: 600, letterSpacing: 1, alignSelf: 'flex-start' }
const row = { padding: '10px 14px', borderBottom: '1px solid #1E1E1E', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
const rowLabel = { fontSize: 12, color: '#666' }
