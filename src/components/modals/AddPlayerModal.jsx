import { useState } from 'react'
import { X } from 'lucide-react'
import { useData } from '../../context/DataContext'

export default function AddPlayerModal({ onClose }) {
  const { coaches, addPlayer } = useData()
  const [form, setForm] = useState({ name: '', coach_id: coaches[0]?.id || '', status: 'active', stake_level: '', discord: '', date_joined: new Date().toISOString().split('T')[0] })
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    try { await addPlayer(form); onClose() }
    catch (err) { alert(err.message) }
    finally { setSaving(false) }
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <div className="flex justify-between items-center" style={{ marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'Oswald', fontSize: 20, margin: 0, color: '#E8E8E8' }}>Add Player</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}><X size={20} /></button>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div>
            <label style={lbl}>Name *</label>
            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={inp} placeholder="Player name" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={lbl}>Coach</label>
              <select value={form.coach_id} onChange={e => setForm(f => ({ ...f, coach_id: e.target.value }))} style={inp}>
                {coaches.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} style={inp}>
                <option value="active">Active</option>
                <option value="attention">Needs Attention</option>
                <option value="flagged">Flagged</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Stake Level</label>
              <input value={form.stake_level} onChange={e => setForm(f => ({ ...f, stake_level: e.target.value }))} style={inp} placeholder="$11-$22" />
            </div>
            <div>
              <label style={lbl}>Discord</label>
              <input value={form.discord} onChange={e => setForm(f => ({ ...f, discord: e.target.value }))} style={inp} placeholder="username#0000" />
            </div>
          </div>
          <div>
            <label style={lbl}>Date Joined</label>
            <input type="date" value={form.date_joined} onChange={e => setForm(f => ({ ...f, date_joined: e.target.value }))} style={inp} />
          </div>
          <div className="flex gap-3 justify-end" style={{ marginTop: 8 }}>
            <button type="button" onClick={onClose} style={{ background: '#2A2A2A', border: '1px solid #3A3A3A', color: '#888', padding: '8px 16px', borderRadius: 6, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" disabled={saving} style={{ background: '#4CD9A8', border: 'none', color: '#0D0D0D', padding: '8px 20px', borderRadius: 6, cursor: 'pointer', fontFamily: 'Oswald', fontWeight: 600 }}>
              {saving ? 'Adding...' : 'Add Player'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }
const modal = { background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 12, padding: 24, width: 480, maxWidth: '95vw' }
const lbl = { display: 'block', fontSize: 11, color: '#888', fontFamily: 'Oswald', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }
const inp = { width: '100%', background: '#111', border: '1px solid #2A2A2A', borderRadius: 6, padding: '8px 10px', color: '#E8E8E8', fontSize: 13, fontFamily: 'Montserrat', outline: 'none' }
