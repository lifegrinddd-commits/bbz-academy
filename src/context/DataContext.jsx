import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase, isConfigured } from '../lib/supabase'
import { MOCK_COACHES, MOCK_PLAYERS, MOCK_FINANCIALS, MOCK_COACH_FINANCIALS } from '../lib/mockData'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [coaches, setCoaches] = useState([])
  const [players, setPlayers] = useState([])
  const [financials, setFinancials] = useState([])
  const [coachFinancials, setCoachFinancials] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAll = useCallback(async () => {
    if (!isConfigured) {
      setCoaches(MOCK_COACHES)
      setPlayers(MOCK_PLAYERS)
      setFinancials(MOCK_FINANCIALS)
      setCoachFinancials(MOCK_COACH_FINANCIALS)
      setLoading(false)
      return
    }
    try {
      const [coachRes, playerRes, finRes, cfRes] = await Promise.all([
        supabase.from('coaches').select('*').order('created_at'),
        supabase.from('players').select('*').order('created_at'),
        supabase.from('player_financials').select('*'),
        supabase.from('coach_financials').select('*'),
      ])
      if (coachRes.error) throw coachRes.error
      if (playerRes.error) throw playerRes.error
      if (finRes.error) throw finRes.error
      // coach_financials may not exist yet — tolerate the error
      setCoaches(coachRes.data)
      setPlayers(playerRes.data)
      setFinancials(finRes.data)
      setCoachFinancials(cfRes.error ? [] : cfRes.data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  // ── Coaches ──
  const addCoach = async (data) => {
    if (!isConfigured) return
    const { data: row, error } = await supabase.from('coaches').insert(data).select().single()
    if (error) throw error
    setCoaches(prev => [...prev, row])
    return row
  }

  const updateCoach = async (id, data) => {
    if (!isConfigured) { setCoaches(prev => prev.map(c => c.id === id ? { ...c, ...data } : c)); return }
    const { data: row, error } = await supabase.from('coaches').update(data).eq('id', id).select().single()
    if (error) throw error
    setCoaches(prev => prev.map(c => c.id === id ? row : c))
    return row
  }

  const deleteCoach = async (id) => {
    if (!isConfigured) { setCoaches(prev => prev.filter(c => c.id !== id)); return }
    const { error } = await supabase.from('coaches').delete().eq('id', id)
    if (error) throw error
    setCoaches(prev => prev.filter(c => c.id !== id))
  }

  // ── Players ──
  const addPlayer = async (data) => {
    if (!isConfigured) return
    const { data: row, error } = await supabase.from('players').insert(data).select().single()
    if (error) throw error
    setPlayers(prev => [...prev, row])
    await supabase.from('player_financials').insert({ player_id: row.id, games_per_year: 0, abi: 0, roi: 0, bbz_share: 50, coaching_fee: 0 })
    const { data: fin } = await supabase.from('player_financials').select('*').eq('player_id', row.id).single()
    if (fin) setFinancials(prev => [...prev, fin])
    return row
  }

  const updatePlayer = async (id, data) => {
    if (!isConfigured) { setPlayers(prev => prev.map(p => p.id === id ? { ...p, ...data } : p)); return }
    const { data: row, error } = await supabase.from('players').update(data).eq('id', id).select().single()
    if (error) throw error
    setPlayers(prev => prev.map(p => p.id === id ? row : p))
    return row
  }

  const deletePlayer = async (id) => {
    if (!isConfigured) { setPlayers(prev => prev.filter(p => p.id !== id)); setFinancials(prev => prev.filter(f => f.player_id !== id)); return }
    const { error } = await supabase.from('players').delete().eq('id', id)
    if (error) throw error
    setPlayers(prev => prev.filter(p => p.id !== id))
    setFinancials(prev => prev.filter(f => f.player_id !== id))
  }

  // ── Player Financials ──
  const updateFinancials = async (playerId, data) => {
    if (!isConfigured) {
      setFinancials(prev => {
        const exists = prev.find(f => f.player_id === playerId)
        const updated = { player_id: playerId, ...data }
        return exists ? prev.map(f => f.player_id === playerId ? { ...f, ...updated } : f) : [...prev, updated]
      })
      return
    }
    const { data: row, error } = await supabase
      .from('player_financials')
      .upsert({ player_id: playerId, ...data, updated_at: new Date().toISOString() }, { onConflict: 'player_id' })
      .select().single()
    if (error) throw error
    setFinancials(prev => {
      const exists = prev.find(f => f.player_id === playerId)
      return exists ? prev.map(f => f.player_id === playerId ? row : f) : [...prev, row]
    })
    return row
  }

  const getPlayerFinancials = (playerId) => financials.find(f => f.player_id === playerId)

  // ── Coach Financials ──
  const updateCoachFinancials = async (coachId, data) => {
    if (!isConfigured) {
      setCoachFinancials(prev => {
        const exists = prev.find(f => f.coach_id === coachId)
        const updated = { coach_id: coachId, ...data }
        return exists ? prev.map(f => f.coach_id === coachId ? { ...f, ...updated } : f) : [...prev, updated]
      })
      return
    }
    const { data: row, error } = await supabase
      .from('coach_financials')
      .upsert({ coach_id: coachId, ...data, updated_at: new Date().toISOString() }, { onConflict: 'coach_id' })
      .select().single()
    if (error) throw error
    setCoachFinancials(prev => {
      const exists = prev.find(f => f.coach_id === coachId)
      return exists ? prev.map(f => f.coach_id === coachId ? row : f) : [...prev, row]
    })
    return row
  }

  const getCoachFinancials = (coachId) => coachFinancials.find(f => f.coach_id === coachId)

  return (
    <DataContext.Provider value={{
      coaches, players, financials, coachFinancials, loading, error, isDemo: !isConfigured,
      addCoach, updateCoach, deleteCoach,
      addPlayer, updatePlayer, deletePlayer,
      updateFinancials, getPlayerFinancials,
      updateCoachFinancials, getCoachFinancials,
      refresh: fetchAll,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => useContext(DataContext)
