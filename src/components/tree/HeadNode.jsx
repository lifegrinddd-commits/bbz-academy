import { Handle, Position } from '@xyflow/react'
import { STATUS_COLORS } from '../../lib/constants'

export default function HeadNode({ data }) {
  return (
    <div
      onClick={() => data.onClick?.()}
      className="flex flex-col items-center cursor-pointer select-none"
      style={{ width: 140 }}
    >
      <div
        style={{
          width: 120, height: 120,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #4CD9A8 0%, #2AA87C 100%)',
          border: '3px solid #4CD9A8',
          boxShadow: '0 0 30px rgba(76,217,168,0.4)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        <span style={{ fontFamily: 'Oswald', fontSize: 11, color: '#0D0D0D', fontWeight: 700, letterSpacing: 2 }}>BBZ</span>
        <span style={{ fontFamily: 'Oswald', fontSize: 13, color: '#0D0D0D', fontWeight: 700 }}>HEAD</span>
      </div>
      <span style={{ fontFamily: 'Oswald', fontSize: 13, color: '#4CD9A8', marginTop: 8, fontWeight: 600, textAlign: 'center', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {data.label}
      </span>
      <Handle type="source" position={Position.Bottom} style={{ background: '#2A2A2A', border: '1px solid #3A3A3A', width: 8, height: 8 }} />
    </div>
  )
}
