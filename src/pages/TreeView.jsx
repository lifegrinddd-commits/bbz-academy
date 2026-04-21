import { useState, useCallback, useEffect } from 'react'
import {
  ReactFlow, Background, Controls, MiniMap,
  useNodesState, useEdgesState,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useData } from '../context/DataContext'
import { buildTreeLayout } from '../lib/treeLayout'
import HeadNode from '../components/tree/HeadNode'
import CoachNode from '../components/tree/CoachNode'
import PlayerNode from '../components/tree/PlayerNode'
import PlayerProfile from '../components/profile/PlayerProfile'
import CoachProfile from '../components/profile/CoachProfile'

const nodeTypes = { head: HeadNode, coach: CoachNode, player: PlayerNode }

export default function TreeView({ searchQuery }) {
  const { coaches, players, updatePlayer } = useData()
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [selectedCoach, setSelectedCoach] = useState(null)

  const buildLayout = useCallback(() => {
    let filteredPlayers = players
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filteredPlayers = players.filter(p => p.name.toLowerCase().includes(q))
    }
    const { nodes: n, edges: e } = buildTreeLayout(
      coaches, filteredPlayers,
      (p) => { setSelectedCoach(null); setSelectedPlayer(p) },
      (c) => { setSelectedPlayer(null); setSelectedCoach(c) },
    )
    setNodes(n)
    setEdges(e)
  }, [coaches, players, searchQuery])

  useEffect(() => { buildLayout() }, [buildLayout])

  const onNodeDragStop = useCallback(async (event, node) => {
    // Coaches drag freely — no reassignment, no layout rebuild
    if (node.type === 'coach' || node.type === 'head') return

    // Players: reassign to nearest coach on drop
    const coachNodes = nodes.filter(n => n.type === 'coach' || n.type === 'head')
    let closestCoach = null
    let minDist = Infinity

    coachNodes.forEach(cn => {
      const dx = node.position.x - cn.position.x
      const dy = node.position.y - cn.position.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < minDist) { minDist = dist; closestCoach = cn }
    })

    if (closestCoach && minDist < 250) {
      const player = players.find(p => p.id === node.id)
      if (player && player.coach_id !== closestCoach.id) {
        await updatePlayer(node.id, { coach_id: closestCoach.id })
      }
    }
    setTimeout(() => buildLayout(), 100)
  }, [nodes, players, updatePlayer, buildLayout])

  // Open player from inside the coach panel
  const handlePlayerFromCoach = useCallback((player) => {
    setSelectedCoach(null)
    setTimeout(() => setSelectedPlayer(player), 50)
  }, [])

  const panelOpen = selectedPlayer || selectedCoach

  return (
    <div style={{ flex: 1, position: 'relative', display: 'flex' }}>
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeDragStop={onNodeDragStop}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          minZoom={0.2}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#1A1A1A" gap={32} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(n) => {
              if (n.type === 'head') return '#4CD9A8'
              if (n.type === 'coach') return n.data.color || '#4CD9A8'
              const statusColors = { active: '#4CD9A8', flagged: '#E74C3C', attention: '#D4A843', inactive: '#888' }
              return statusColors[n.data.status] || '#888'
            }}
            maskColor="rgba(0,0,0,0.6)"
          />
        </ReactFlow>
      </div>

      {/* Slide-out panel */}
      <div style={{
        width: panelOpen ? 400 : 0,
        transition: 'width 0.3s ease',
        overflow: 'hidden',
        borderLeft: '1px solid #2A2A2A',
        flexShrink: 0,
      }}>
        {selectedPlayer && (
          <PlayerProfile
            key={selectedPlayer.id}
            player={selectedPlayer}
            onClose={() => setSelectedPlayer(null)}
          />
        )}
        {selectedCoach && !selectedPlayer && (() => {
          // Calculate depth of selected coach in the hierarchy
          let depth = 0
          let current = selectedCoach
          while (current.parent_id) {
            depth++
            current = coaches.find(c => c.id === current.parent_id) || { parent_id: null }
          }
          return (
            <CoachProfile
              key={selectedCoach.id}
              coach={selectedCoach}
              depth={depth}
              onClose={() => setSelectedCoach(null)}
              onPlayerClick={handlePlayerFromCoach}
            />
          )
        })()}
      </div>
    </div>
  )
}
