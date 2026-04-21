const LEVEL_HEIGHT = 190
const MIN_LEAF_WIDTH = 160
const PLAYER_SPACING = 95
const MIN_COACH_SPACING = 140

// Recursively calculate how much horizontal space a subtree needs
function getSubtreeWidth(coachId, childrenMap, players) {
  const children = childrenMap[coachId] || []
  const directPlayers = players.filter(p => p.coach_id === coachId)

  const coachChildrenWidth = children.reduce(
    (sum, c) => sum + getSubtreeWidth(c.id, childrenMap, players),
    0
  )
  const directPlayerWidth = directPlayers.length * PLAYER_SPACING

  // If leaf coach: width is based on players (or minimum)
  if (children.length === 0) {
    return Math.max(MIN_LEAF_WIDTH, directPlayerWidth + PLAYER_SPACING)
  }

  // Internal coach: width is children + any direct players beside them
  return Math.max(MIN_COACH_SPACING, coachChildrenWidth + directPlayerWidth)
}

export function buildTreeLayout(coaches, players, onPlayerClick, onCoachClick) {
  if (coaches.length === 0) return { nodes: [], edges: [] }

  const nodes = []
  const edges = []

  const head = coaches.find(c => !c.parent_id) || coaches[0]

  // Build parent→children map
  const childrenMap = {}
  coaches.forEach(c => {
    if (c.id !== head.id && c.parent_id) {
      if (!childrenMap[c.parent_id]) childrenMap[c.parent_id] = []
      childrenMap[c.parent_id].push(c)
    }
  })

  // Node circle sizes shrink with depth
  const NODE_SIZES = [120, 104, 80, 68, 58, 52]
  const getNodeSize = (depth) => NODE_SIZES[Math.min(depth, NODE_SIZES.length - 1)]

  function placeCoach(coach, centerX, y, depth) {
    const children = childrenMap[coach.id] || []
    const directPlayers = players.filter(p => p.coach_id === coach.id)
    const nodeSize = getNodeSize(depth)
    const isHead = depth === 0

    nodes.push({
      id: coach.id,
      type: isHead ? 'head' : 'coach',
      position: { x: centerX - nodeSize / 2, y },
      draggable: !isHead,
      data: {
        label: coach.name,
        role: coach.role,
        color: coach.color || '#4CD9A8',
        depth,
        nodeSize,
        playerCount: directPlayers.length,
        childCount: children.length,
        onClick: () => onCoachClick?.(coach),
      },
      draggable: false,
    })

    // Place sub-coaches and direct players side by side at next level
    const allChildren = [...children] // coach children
    const childY = y + LEVEL_HEIGHT

    if (children.length > 0 || directPlayers.length > 0) {
      // Total width = sum of coach subtrees + player slots
      const coachBlockWidth = children.reduce(
        (sum, c) => sum + getSubtreeWidth(c.id, childrenMap, players),
        0
      )
      const playerBlockWidth = directPlayers.length * PLAYER_SPACING

      const totalWidth = coachBlockWidth + playerBlockWidth
      let curX = centerX - totalWidth / 2

      // Place sub-coaches
      children.forEach(child => {
        const w = getSubtreeWidth(child.id, childrenMap, players)
        const childCenterX = curX + w / 2

        edges.push({
          id: `e-${coach.id}-${child.id}`,
          source: coach.id,
          target: child.id,
          type: 'smoothstep',
          style: { stroke: '#2A2A2A', strokeWidth: 2 },
        })

        placeCoach(child, childCenterX, childY, depth + 1)
        curX += w
      })

      // Place direct players (after coaches in the same row)
      directPlayers.forEach((player, i) => {
        const px = curX + i * PLAYER_SPACING + PLAYER_SPACING / 2

        nodes.push({
          id: player.id,
          type: 'player',
          position: { x: px - 40, y: childY },
          data: {
            label: player.name,
            status: player.status,
            stake: player.stake_level,
            coachId: player.coach_id,
            onClick: () => onPlayerClick?.(player),
          },
          draggable: true,
        })

        edges.push({
          id: `e-${coach.id}-${player.id}`,
          source: coach.id,
          target: player.id,
          type: 'smoothstep',
          style: { stroke: '#2A2A2A', strokeWidth: 1.5 },
        })
      })
    }
  }

  placeCoach(head, 0, 0, 0)

  return { nodes, edges }
}
