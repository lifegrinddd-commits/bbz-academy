import { Handle, Position } from '@xyflow/react'

export default function CoachNode({ data }) {
  const color = data.color || '#4CD9A8'
  const size = data.nodeSize || 90
  const nameFontSize = size >= 90 ? 12 : size >= 76 ? 11 : 10
  const roleFontSize = size >= 90 ? 10 : 9

  return (
    <div
      onClick={() => data.onClick?.()}
      className="flex flex-col items-center cursor-pointer select-none"
      style={{ width: size + 28 }}
    >
      <Handle type="target" position={Position.Top} style={{ background: '#2A2A2A', border: '1px solid #3A3A3A', width: 7, height: 7 }} />
      <div
        style={{
          width: size, height: size,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${color}18, ${color}38)`,
          border: `2px solid ${color}`,
          boxShadow: `0 0 ${size * 0.18}px ${color}28`,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        <span style={{
          fontFamily: 'Oswald', fontSize: nameFontSize, color, fontWeight: 700,
          textAlign: 'center', padding: '0 6px', lineHeight: 1.2,
          letterSpacing: 0.5, textShadow: `0 0 8px ${color}66`,
        }}>
          {data.label}
        </span>
        {data.playerCount > 0 && (
          <span style={{ fontSize: 9, color: `${color}99`, marginTop: 2, fontFamily: 'Oswald', letterSpacing: 1 }}>
            {data.playerCount}P
          </span>
        )}
      </div>
      <span style={{
        fontSize: roleFontSize, color: '#AAA', marginTop: 4,
        fontFamily: 'Oswald', fontWeight: 500, letterSpacing: 1,
        textAlign: 'center', textTransform: 'uppercase',
        maxWidth: size + 20,
      }}>
        {data.role || 'Coach'}
      </span>
      <Handle type="source" position={Position.Bottom} style={{ background: '#2A2A2A', border: '1px solid #3A3A3A', width: 7, height: 7 }} />
    </div>
  )
}
