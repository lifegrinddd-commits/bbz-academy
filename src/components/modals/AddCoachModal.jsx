import { useState } from 'react'
import { X } from 'lucide-react'
import { useData } from '../../context/DataContext'

const ROLE_OPTIONS = [
  'Head Coach',
  'Sub-Manager',
  'Coach',
  'Alpha',
  'Division Manager',
  'Italy Management',
  'Italy Alpha',
  'Regional Manager',
]

export default function AddCoachModal({ onClose }) {
  const { coaches, addCoach } = useData()
  const head = coaches.find(c => !c.parent_id)

  // Build indented label to show hierarchy in the parent dropdown
  const getDepth = (coachId, depth = 0) => {
    const coach = coaches.find(c => c.id === coachId)
    if (!coach || !coach.parent_id) return depth
    return getDepth(coach.parent_id, depth + 1)
  }

  const parentOptions = coaches.map(c => ({
    ...c,
    depth: getDepth(c.id),
    label: '—'.repeat(getDepth(c.id)) + ' ' + c.name,
  }))

  const [form, setForm] = useState({
    name: '',
    role: 'Alpha',
    specialty: '',
    discord: '',
    color: '#4CD9A8',
    parent_id: head?.id || '',
  })
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    try { await addCoach(form); onClose() }
    catch (err) { alert(err.message) }
    finally { setSaving(false) }
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <div className="flex justify-between items-center" style={{ marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'Oswald', fontSize: 20, margin: 0, color: '#E8E8E8' }}>Add Coach / Role</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}><X size={20} /></button>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div>
            <label style={lbl}>Name *</label>
            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={inp} placeholder="Name" />
          </div>

          <div>
            <label style={lbl}>Reports To (Parent)</label>
            <select value={form.parent_id} onChange={e => setForm(f => ({ ...f, parent_id: e.target.value }))} style={inp}>
              {parentOptions.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={lbl}>Role / Level</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} style={inp}>
                {ROLE_OPTIONS.map(r => <option key={r}>{r}</option>)}
                <option value={form.role}>{!ROLE_OPTIONS.includes(form.role) ? form.role : ''}</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Specialty</label>
              <input value={form.specialty} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))} style={inp} placeholder="MTT, Cash, Spins..." />
            </div>
            <div>
              <label style={lbl}>Discord</label>
              <input value={form.discord} onChange={e => setForm(f => ({ ...f, discord: e.target.value }))} style={inp} placeholder="username#0000" />
            </div>
            <div>
              <label style={lbl}>Branch Color</label>
              <div className="flex gap-2">
                <input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                  style={{ width: 40, height: 36, borderRadius: 4, border: '1px solid #2A2A2A', background: 'none', cursor: 'pointer' }} />
                <input value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} style={{ ...inp, flex: 1 }} />
              </div>
            </div>
          </div>

          <div style={{ background: '#111', border: '1px solid #2A2A2A', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#666' }}>
            <strong style={{ color: '#888' }}>Tip:</strong> Use "Reports To" to place this node in the right level of the tree. Head Coaches report to BBZ Head, Alphas report to a Head Coach, Italy roles report to Italy Management, etc.
          </div>

          <div className="flex gap-3 justify-end" style={{ marginTop: 4 }}>
            <button type="button" onClick={onClose} style={{ background: '#2A2A2A', border: '1px solid #3A3A3A', color: '#888', padding: '8px 16px', borderRadius: 6, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" disabled={saving} style={{ background: '#D4A843', border: 'none', color: '#0D0D0D', padding: '8px 20px', borderRadius: 6, cursor: 'pointer', fontFamily: 'Oswald', fontWeight: 600 }}>
              {saving ? 'Adding...' : 'Add to Tree'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }
const modal = { background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 12, padding: 24, width: 480, maxWidth: '95vw' }
const lbl = { display: 'block', fontSize: 11, color: '#888', fontFamily: 'Oswald', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }
const inp = { width: '100%', background: '#111', border: '1px solid #2A2A2A', borderRadius: 6, padding: '8px 10px', color: '#E8E8E8', fontSize: 13, fontFamily: 'Montserrat', outline: 'none' }
