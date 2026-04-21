import { useState } from 'react'
import { Search, Plus, Users, DollarSign, RefreshCw } from 'lucide-react'
import { DataProvider, useData } from './context/DataContext'
import { isConfigured } from './lib/supabase'
import TreeView from './pages/TreeView'
import Financials from './pages/Financials'
import AddPlayerModal from './components/modals/AddPlayerModal'
import AddCoachModal from './components/modals/AddCoachModal'

function SetupScreen() {
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20, padding: 40 }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #4CD9A8, #2AA87C)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontFamily: 'Oswald', fontSize: 20, color: '#0D0D0D', fontWeight: 700 }}>BBZ</span>
      </div>
      <h1 style={{ fontFamily: 'Oswald', fontSize: 28, color: '#E8E8E8', margin: 0 }}>BBZ ACADEMY</h1>
      <div style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 12, padding: 32, maxWidth: 560, width: '100%' }}>
        <h2 style={{ fontFamily: 'Oswald', fontSize: 18, color: '#D4A843', margin: '0 0 16px', letterSpacing: 1 }}>SETUP REQUIRED</h2>
        <p style={{ color: '#888', fontSize: 14, lineHeight: 1.7, margin: '0 0 20px' }}>
          Connect your Supabase database to get started. Add your credentials to the <code style={{ color: '#4CD9A8', background: '#111', padding: '2px 6px', borderRadius: 4 }}>.env</code> file in the project root:
        </p>
        <div style={{ background: '#111', border: '1px solid #2A2A2A', borderRadius: 8, padding: 16, fontFamily: 'monospace', fontSize: 13, color: '#4CD9A8', lineHeight: 2, marginBottom: 20 }}>
          <div><span style={{ color: '#666' }}># bbz-academy/.env</span></div>
          <div>VITE_SUPABASE_URL=<span style={{ color: '#D4A843' }}>https://xxxx.supabase.co</span></div>
          <div>VITE_SUPABASE_ANON_KEY=<span style={{ color: '#D4A843' }}>your-anon-key</span></div>
        </div>
        <div style={{ borderTop: '1px solid #2A2A2A', paddingTop: 16 }}>
          <p style={{ color: '#666', fontSize: 13, margin: '0 0 8px' }}>Then run the SQL schema in your Supabase SQL Editor:</p>
          <code style={{ color: '#4CD9A8', fontSize: 13 }}>supabase_schema.sql</code>
          <p style={{ color: '#555', fontSize: 12, margin: '12px 0 0' }}>After editing .env, save it and the app will reload automatically.</p>
        </div>
      </div>
    </div>
  )
}

function AppInner() {
  const { loading, error, players, coaches, refresh } = useData()
  const [page, setPage] = useState('tree')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddPlayer, setShowAddPlayer] = useState(false)
  const [showAddCoach, setShowAddCoach] = useState(false)

  if (error) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div style={{ color: '#E74C3C', fontFamily: 'Oswald', fontSize: 20 }}>Connection Error</div>
        <div style={{ color: '#888', fontSize: 14 }}>{error}</div>
        <div style={{ color: '#666', fontSize: 12, textAlign: 'center', maxWidth: 400 }}>
          Make sure your Supabase credentials are set in <code style={{ color: '#4CD9A8' }}>.env</code>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Header */}
      <header style={{ background: '#111', borderBottom: '1px solid #2A2A2A', padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16, height: 56, flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 8 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #4CD9A8, #2AA87C)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: 'Oswald', fontSize: 12, color: '#0D0D0D', fontWeight: 700, letterSpacing: 1 }}>BBZ</span>
          </div>
          <div>
            <div style={{ fontFamily: 'Oswald', fontSize: 15, color: '#E8E8E8', fontWeight: 600, letterSpacing: 1 }}>BBZ ACADEMY</div>
            <div style={{ fontSize: 9, color: '#555', fontFamily: 'Montserrat', letterSpacing: 1 }}>PLAYER MANAGEMENT</div>
          </div>
        </div>

        {/* Nav tabs */}
        <div style={{ display: 'flex', gap: 0, borderRadius: 6, overflow: 'hidden', border: '1px solid #2A2A2A' }}>
          {[
            { id: 'tree', icon: <Users size={13} />, label: 'Tree' },
            { id: 'financials', icon: <DollarSign size={13} />, label: 'Financials' },
          ].map(tab => (
            <button key={tab.id} onClick={() => setPage(tab.id)} style={{
              background: page === tab.id ? '#4CD9A8' : '#1A1A1A',
              color: page === tab.id ? '#0D0D0D' : '#888',
              border: 'none', padding: '7px 14px', cursor: 'pointer',
              fontFamily: 'Oswald', fontSize: 12, fontWeight: 600, letterSpacing: 1,
              display: 'flex', alignItems: 'center', gap: 5,
              transition: 'all 0.15s',
            }}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', maxWidth: 300, width: '100%' }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#555' }} />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search players..."
            style={{ width: '100%', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, padding: '6px 10px 6px 30px', color: '#E8E8E8', fontSize: 12, fontFamily: 'Montserrat', outline: 'none' }}
          />
        </div>

        <div style={{ flex: 1 }} />

        {/* Stats */}
        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#666', fontFamily: 'Montserrat' }}>
          <span><span style={{ color: '#4CD9A8', fontWeight: 600 }}>{players.length}</span> Players</span>
          <span><span style={{ color: '#D4A843', fontWeight: 600 }}>{coaches.filter(c => c.parent_id).length}</span> Coaches</span>
        </div>

        {/* Action buttons */}
        <button onClick={() => setShowAddCoach(true)} style={{ background: '#D4A843', border: 'none', color: '#0D0D0D', padding: '7px 14px', borderRadius: 6, cursor: 'pointer', fontFamily: 'Oswald', fontSize: 12, fontWeight: 600, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 5 }}>
          <Plus size={13} /> COACH
        </button>
        <button onClick={() => setShowAddPlayer(true)} style={{ background: '#4CD9A8', border: 'none', color: '#0D0D0D', padding: '7px 14px', borderRadius: 6, cursor: 'pointer', fontFamily: 'Oswald', fontSize: 12, fontWeight: 600, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 5 }}>
          <Plus size={13} /> PLAYER
        </button>

        <button onClick={refresh} style={{ background: '#1A1A1A', border: '1px solid #2A2A2A', color: '#666', padding: '7px 10px', borderRadius: 6, cursor: 'pointer' }}>
          <RefreshCw size={13} />
        </button>
      </header>

      {/* Demo banner */}
      {!isConfigured && (
        <div style={{ background: '#1A1200', borderBottom: '1px solid #D4A84344', padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#D4A843' }}>
          <span style={{ fontFamily: 'Oswald', letterSpacing: 1 }}>DEMO MODE</span>
          <span style={{ color: '#888' }}>— Showing sample data. Edit <code style={{ color: '#4CD9A8' }}>bbz-academy/.env</code> with your Supabase credentials to connect your database.</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #2A2A2A', borderTop: '3px solid #4CD9A8', animation: 'spin 0.8s linear infinite' }} />
          <div style={{ color: '#666', fontSize: 13 }}>Loading academy data...</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {!loading && (
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {page === 'tree' && <TreeView searchQuery={searchQuery} />}
          {page === 'financials' && <Financials />}
        </div>
      )}

      {showAddPlayer && <AddPlayerModal onClose={() => setShowAddPlayer(false)} />}
      {showAddCoach && <AddCoachModal onClose={() => setShowAddCoach(false)} />}
    </>
  )
}

export default function App() {
  return (
    <DataProvider>
      <AppInner />
    </DataProvider>
  )
}
