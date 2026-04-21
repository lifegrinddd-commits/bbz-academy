import { useState, useEffect } from 'react'
import { X, Plus, Trash2, Check } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { supabase, isConfigured } from '../../lib/supabase'
import { STATUS_COLORS, STATUS_LABELS, NOTE_TYPES, NOTE_TYPE_COLORS } from '../../lib/constants'

export default function PlayerProfile({ player, onClose }) {
  const { coaches, updatePlayer, deletePlayer, updateFinancials, getPlayerFinancials } = useData()
  const [tab, setTab] = useState('overview')
  const [form, setForm] = useState({ ...player })
  const [fin, setFin] = useState({
    games_per_year: 0,
    abi: 0,
    roi: 0,
    bbz_share: 50,
    coaching_fee: 0,
  })
  const [notes, setNotes] = useState([])
  const [tasks, setTasks] = useState([])
  const [newNote, setNewNote] = useState('')
  const [noteType, setNoteType] = useState('general')
  const [newTask, setNewTask] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const f = getPlayerFinancials(player.id)
    if (f) {
      setFin({
        games_per_year: f.games_per_year || 0,
        abi: f.abi || 0,
        roi: f.roi || 0,
        bbz_share: f.bbz_share ?? 50,
        coaching_fee: f.coaching_fee || 0,
      })
    }
    loadNotes()
    loadTasks()
  }, [player.id])

  const loadNotes = async () => {
    if (!isConfigured) return
    const { data } = await supabase.from('notes').select('*').eq('player_id', player.id).order('created_at', { ascending: false })
    setNotes(data || [])
  }

  const loadTasks = async () => {
    if (!isConfigured) return
    const { data } = await supabase.from('study_plans').select('*').eq('player_id', player.id).order('created_at')
    setTasks(data || [])
  }

  const saveOverview = async () => {
    setSaving(true)
    try { await updatePlayer(player.id, { bio: form.bio, status: form.status, coach_id: form.coach_id, stake_level: form.stake_level, discord: form.discord, player_type: form.player_type, financial_stability: form.financial_stability }) }
    finally { setSaving(false) }
  }

  const saveFinancials = async () => {
    setSaving(true)
    try { await updateFinancials(player.id, fin) }
    finally { setSaving(false) }
  }

  const addNote = async () => {
    if (!newNote.trim() || !isConfigured) return
    const { data } = await supabase.from('notes').insert({ player_id: player.id, content: newNote.trim(), type: noteType }).select().single()
    if (data) { setNotes(prev => [data, ...prev]); setNewNote('') }
  }

  const deleteNote = async (id) => {
    if (!isConfigured) return
    await supabase.from('notes').delete().eq('id', id)
    setNotes(prev => prev.filter(n => n.id !== id))
  }

  const addTask = async () => {
    if (!newTask.trim() || !isConfigured) return
    const { data } = await supabase.from('study_plans').insert({ player_id: player.id, task: newTask.trim(), completed: false }).select().single()
    if (data) { setTasks(prev => [...prev, data]); setNewTask('') }
  }

  const toggleTask = async (task) => {
    if (!isConfigured) return
    const { data } = await supabase.from('study_plans').update({ completed: !task.completed }).eq('id', task.id).select().single()
    if (data) setTasks(prev => prev.map(t => t.id === task.id ? data : t))
  }

  const deleteTask = async (id) => {
    if (!isConfigured) return
    await supabase.from('study_plans').delete().eq('id', id)
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const handleDeletePlayer = async () => {
    if (!confirm(`Delete ${player.name}? This cannot be undone.`)) return
    await deletePlayer(player.id)
    onClose()
  }

  // Financial calculations
  const games = parseFloat(fin.games_per_year) || 0
  const abi = parseFloat(fin.abi) || 0
  const roi = parseFloat(fin.roi) || 0
  const bbzShare = parseFloat(fin.bbz_share) || 0
  const coachingFee = parseFloat(fin.coaching_fee) || 0

  const grossProfit = games * abi * (roi / 100)
  const bbzProfit = grossProfit * (bbzShare / 100)
  const playerProfit = grossProfit * ((100 - bbzShare) / 100)
  const netToBBZ = bbzProfit - coachingFee

  const fmt = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const statusColor = STATUS_COLORS[form.status] || '#888'

  return (
    <div className="flex flex-col h-full" style={{ background: '#141414' }}>
      {/* Header */}
      <div style={{ background: '#1A1A1A', borderBottom: '1px solid #2A2A2A', padding: '16px 20px' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: statusColor, boxShadow: `0 0 8px ${statusColor}` }} />
            <h2 style={{ fontFamily: 'Oswald', fontSize: 22, margin: 0, color: '#E8E8E8' }}>{player.name}</h2>
          </div>
          <div className="flex gap-2">
            <button onClick={handleDeletePlayer} style={{ background: '#2A1A1A', border: '1px solid #E74C3C44', color: '#E74C3C', padding: '6px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>
              <Trash2 size={14} />
            </button>
            <button onClick={onClose} style={{ background: '#2A2A2A', border: '1px solid #3A3A3A', color: '#888', padding: '6px 10px', borderRadius: 6, cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="flex gap-0 mt-4">
          {['overview', 'financials', 'study'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                background: tab === t ? '#4CD9A8' : 'transparent',
                color: tab === t ? '#0D0D0D' : '#888',
                border: 'none', borderBottom: tab === t ? '2px solid #4CD9A8' : '2px solid transparent',
                padding: '8px 16px', cursor: 'pointer',
                fontFamily: 'Oswald', fontSize: 13, fontWeight: 600,
                letterSpacing: 1, textTransform: 'uppercase',
                borderRadius: tab === t ? '6px 6px 0 0' : 0,
                transition: 'all 0.2s',
              }}
            >
              {t === 'study' ? 'Study Plan' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto" style={{ padding: 20 }}>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div className="flex flex-col gap-4">
            <div>
              <label style={lbl}>Bio / Notes</label>
              <textarea value={form.bio || ''} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={4} style={inp} placeholder="Goals, background, important info..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label style={lbl}>Status</label>
                <select value={form.status || 'active'} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} style={inp}>
                  {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>Coach / Alpha</label>
                <select value={form.coach_id || ''} onChange={e => setForm(f => ({ ...f, coach_id: e.target.value }))} style={inp}>
                  {coaches.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>Stake Level</label>
                <input value={form.stake_level || ''} onChange={e => setForm(f => ({ ...f, stake_level: e.target.value }))} style={inp} placeholder="e.g. $11-$22" />
              </div>
              <div>
                <label style={lbl}>Discord</label>
                <input value={form.discord || ''} onChange={e => setForm(f => ({ ...f, discord: e.target.value }))} style={inp} placeholder="username#0000" />
              </div>
              <div>
                <label style={lbl}>Player Type</label>
                <select value={form.player_type || ''} onChange={e => setForm(f => ({ ...f, player_type: e.target.value }))} style={inp}>
                  <option value="">— Select —</option>
                  <option value="full_time">Full Time</option>
                  <option value="semi_full_time">Semi Full Time</option>
                  <option value="part_time">Part Time</option>
                </select>
              </div>
              <div>
                <label style={lbl}>Financial Stability</label>
                <select value={form.financial_stability || ''} onChange={e => setForm(f => ({ ...f, financial_stability: e.target.value }))} style={{ ...inp, borderColor: stabilityBorderColor(form.financial_stability) }}>
                  <option value="">— Select —</option>
                  <option value="12m_plus">12 Months+</option>
                  <option value="6m_plus">6 Months+</option>
                  <option value="under_3m">Under 3 Months</option>
                </select>
              </div>
            </div>

            {/* Risk indicator */}
            {form.financial_stability === 'under_3m' && (
              <div style={{ background: '#2A1A0A', border: '1px solid #E74C3C66', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 16 }}>⚠️</span>
                <div>
                  <div style={{ fontFamily: 'Oswald', fontSize: 12, color: '#E74C3C', letterSpacing: 1 }}>HIGH RISK — UNDER 3 MONTHS RUNWAY</div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>Be conservative with stake increases. Check in regularly.</div>
                </div>
              </div>
            )}
            {form.financial_stability === '6m_plus' && (
              <div style={{ background: '#1A1A0A', border: '1px solid #D4A84366', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 16 }}>⚡</span>
                <div>
                  <div style={{ fontFamily: 'Oswald', fontSize: 12, color: '#D4A843', letterSpacing: 1 }}>MODERATE — 6 MONTHS RUNWAY</div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>Stable but monitor before moving stakes up.</div>
                </div>
              </div>
            )}

            <div>
              <label style={lbl}>Date Joined</label>
              <div style={{ color: '#888', fontSize: 13 }}>{player.date_joined ? new Date(player.date_joined).toLocaleDateString() : '—'}</div>
            </div>
            <button onClick={saveOverview} disabled={saving} style={saveBtn}>{saving ? 'Saving...' : 'Save Changes'}</button>

            {/* Notes */}
            <div style={{ borderTop: '1px solid #2A2A2A', paddingTop: 16, marginTop: 8 }}>
              <h3 style={{ fontFamily: 'Oswald', fontSize: 16, color: '#4CD9A8', margin: '0 0 12px' }}>Notes</h3>
              <div className="flex gap-2 mb-3">
                <select value={noteType} onChange={e => setNoteType(e.target.value)} style={{ ...inp, flex: '0 0 100px' }}>
                  {NOTE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <input value={newNote} onChange={e => setNewNote(e.target.value)} onKeyDown={e => e.key === 'Enter' && addNote()} style={{ ...inp, flex: 1 }} placeholder="Add a note..." />
                <button onClick={addNote} style={{ background: '#4CD9A8', border: 'none', color: '#0D0D0D', padding: '0 12px', borderRadius: 6, cursor: 'pointer' }}><Plus size={16} /></button>
              </div>
              <div className="flex flex-col gap-2">
                {notes.map(note => (
                  <div key={note.id} style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8, padding: '10px 12px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 10, color: NOTE_TYPE_COLORS[note.type], fontFamily: 'Oswald', letterSpacing: 1, textTransform: 'uppercase', flexShrink: 0, marginTop: 2 }}>{note.type}</span>
                    <span style={{ flex: 1, fontSize: 13, color: '#CCC', lineHeight: 1.5 }}>{note.content}</span>
                    <div className="flex items-center gap-2" style={{ flexShrink: 0 }}>
                      <span style={{ fontSize: 11, color: '#555' }}>{new Date(note.created_at).toLocaleDateString()}</span>
                      <button onClick={() => deleteNote(note.id)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 0 }}><Trash2 size={12} /></button>
                    </div>
                  </div>
                ))}
                {notes.length === 0 && <p style={{ color: '#555', fontSize: 13 }}>No notes yet.</p>}
              </div>
            </div>
          </div>
        )}

        {/* ── FINANCIALS ── */}
        {tab === 'financials' && (
          <div className="flex flex-col gap-4">

            {/* Inputs */}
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
                  <input type="number" value={fin.roi} onChange={e => setFin(f => ({ ...f, roi: e.target.value }))} style={{ ...inp, paddingRight: 28 }} placeholder="0.00" step="0.01" />
                  <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#555', fontSize: 13 }}>%</span>
                </div>
              </div>
              <div>
                <label style={lbl}>BBZ Share (%)</label>
                <div style={{ position: 'relative' }}>
                  <input type="number" value={fin.bbz_share} onChange={e => setFin(f => ({ ...f, bbz_share: e.target.value }))} style={{ ...inp, paddingRight: 28, borderColor: '#D4A84366' }} placeholder="50" min="0" max="100" />
                  <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#D4A843', fontSize: 13 }}>%</span>
                </div>
                <div style={{ fontSize: 10, color: '#555', marginTop: 3 }}>Player keeps {(100 - bbzShare).toFixed(0)}%</div>
              </div>
            </div>

            <div>
              <label style={lbl}>Coaching Fee ($)</label>
              <input type="number" value={fin.coaching_fee} onChange={e => setFin(f => ({ ...f, coaching_fee: e.target.value }))} style={inp} placeholder="0.00" />
            </div>

            {/* Calculated breakdown */}
            <div style={{ background: '#111', border: '1px solid #2A2A2A', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ padding: '10px 14px', borderBottom: '1px solid #1E1E1E', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#666' }}>Gross Profit <span style={{ color: '#555', fontSize: 10 }}>(games × ABI × ROI)</span></span>
                <span style={{ fontFamily: 'Oswald', fontSize: 15, color: '#E8E8E8' }}>{fmt(grossProfit)}</span>
              </div>
              <div style={{ padding: '10px 14px', borderBottom: '1px solid #1E1E1E', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#666' }}>Player's Cut <span style={{ color: '#555', fontSize: 10 }}>({(100 - bbzShare).toFixed(0)}%)</span></span>
                <span style={{ fontFamily: 'Oswald', fontSize: 15, color: '#888' }}>{fmt(playerProfit)}</span>
              </div>
              <div style={{ padding: '10px 14px', borderBottom: '1px solid #1E1E1E', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#666' }}>BBZ Gross <span style={{ color: '#555', fontSize: 10 }}>({bbzShare.toFixed(0)}%)</span></span>
                <span style={{ fontFamily: 'Oswald', fontSize: 15, color: '#4CD9A8' }}>{fmt(bbzProfit)}</span>
              </div>
              <div style={{ padding: '10px 14px', borderBottom: '1px solid #1E1E1E', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#666' }}>Coaching Fee</span>
                <span style={{ fontFamily: 'Oswald', fontSize: 15, color: '#E74C3C' }}>−{fmt(coachingFee)}</span>
              </div>
              <div style={{ padding: '12px 14px', background: '#1A2A1A', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'Oswald', fontSize: 13, color: '#4CD9A8', letterSpacing: 1 }}>NET TO BBZ</span>
                <span style={{ fontFamily: 'Oswald', fontSize: 22, color: netToBBZ >= 0 ? '#4CD9A8' : '#E74C3C' }}>{fmt(netToBBZ)}</span>
              </div>
            </div>

            <button onClick={saveFinancials} disabled={saving} style={saveBtn}>{saving ? 'Saving...' : 'Save Financials'}</button>
          </div>
        )}

        {/* ── STUDY PLAN ── */}
        {tab === 'study' && (
          <div className="flex flex-col gap-4">
            <div className="flex gap-2">
              <input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTask()} style={{ ...inp, flex: 1 }} placeholder="Add a study task..." />
              <button onClick={addTask} style={{ background: '#4CD9A8', border: 'none', color: '#0D0D0D', padding: '0 14px', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}><Plus size={16} /></button>
            </div>
            <div className="flex flex-col gap-2">
              {tasks.map(task => (
                <div key={task.id} style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button onClick={() => toggleTask(task)} style={{ width: 20, height: 20, borderRadius: 4, border: `2px solid ${task.completed ? '#4CD9A8' : '#3A3A3A'}`, background: task.completed ? '#4CD9A8' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {task.completed && <Check size={12} color="#0D0D0D" />}
                  </button>
                  <span style={{ flex: 1, fontSize: 13, color: task.completed ? '#555' : '#CCC', textDecoration: task.completed ? 'line-through' : 'none' }}>{task.task}</span>
                  <button onClick={() => deleteTask(task.id)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 0 }}><Trash2 size={14} /></button>
                </div>
              ))}
              {tasks.length === 0 && <p style={{ color: '#555', fontSize: 13 }}>No tasks yet.</p>}
            </div>
            <div style={{ fontSize: 12, color: '#555' }}>{tasks.filter(t => t.completed).length} / {tasks.length} completed</div>
          </div>
        )}
      </div>
    </div>
  )
}

const stabilityBorderColor = (v) => ({ under_3m: '#E74C3C88', '6m_plus': '#D4A84388', '12m_plus': '#4CD9A844' }[v] || '#2A2A2A')

const lbl = { display: 'block', fontSize: 11, color: '#888', fontFamily: 'Oswald', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }
const inp = { width: '100%', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, padding: '8px 10px', color: '#E8E8E8', fontSize: 13, fontFamily: 'Montserrat', outline: 'none' }
const saveBtn = { background: '#4CD9A8', color: '#0D0D0D', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontFamily: 'Oswald', fontSize: 14, fontWeight: 600, letterSpacing: 1, alignSelf: 'flex-start' }
