import { Handle, Position } from '@xyflow/react'
import { STATUS_COLORS } from '../../lib/constants'

export default function PlayerNode({ data, dragging }) {
  const statusColor = STATUS_COLORS[data.status] || '#888888'

  return (
    <div
      onClick={() => !dragging && data.onClick?.()}
      className="flex flex-col items-center cursor-pointer select-none"
      style={{ width: 80 }}
    >
      <Handle type="target" position={Position.Top} style={{ background: '#2A2A2A', border: '1px solid #3A3A3A', width: 6, height: 6 }} />
      <div
        style={{
          width: 64, height: 64,
          borderRadius: '50%',
          background: '#1A1A1A',
          border: `2px solid ${statusColor}66`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative',
          boxShadow: dragging ? `0 0 20px ${statusColor}66` : 'none',
          transition: 'box-shadow 0.2s',
        }}
      >
        <div
          style={{
            width: 10, height: 10, borderRadius: '50%',
            background: statusColor,
            position: 'absolute', top: 4, right: 4,
            boxShadow: `0 0 6px ${statusColor}`,
          }}
        />
        <span style={{
          fontFamily: 'Oswald',
          fontSize: 10,
          color: '#E8E8E8',
          textAlign: 'center',
          padding: '0 6px',
          lineHeight: 1.25,
          fontWeight: 600,
          letterSpacing: 0.3,
        }}>
          {data.label}
        </span>
      </div>
      <span style={{ fontSize: 9, color: '#AAA', marginTop: 4, fontFamily: 'Oswald', fontWeight: 500, letterSpacing: 0.5, textAlign: 'center', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {data.stake}
      </span>
    </div>
  )
}
