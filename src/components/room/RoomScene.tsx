/* The background of each room: wall colour plus room-specific furniture
   (desks, shelves, lab benches, monitors, cafeteria tables). */
import type { LevelId } from '../../game/types'

const WALLS: Record<LevelId, string> = {
  math: 'linear-gradient(#24304f, #1a2240)',
  history: 'linear-gradient(#3a2a22, #231812)',
  library: 'linear-gradient(#2b1f2e, #1a1220)',
  science: 'linear-gradient(#1d3a3a, #11262a)',
  computer: 'linear-gradient(#0e1630, #070b1c)',
  cafeteria: 'linear-gradient(#3a2e22, #22190f)',
}

export function RoomScene({ id }: { id: LevelId }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" style={{ background: WALLS[id] }}>
      <div className="absolute inset-x-0 bottom-0 h-[22%] tex-floor opacity-80" />
      <svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[38%] w-full opacity-70">
        {id === 'math' && <Desks color="#6b4a35" />}
        {id === 'history' && (
          <>
            <Desks color="#5a3b26" />
            <Scroll x={120} /> <Scroll x={1380} />
          </>
        )}
        {id === 'library' && <Shelves />}
        {id === 'science' && <LabBench />}
        {id === 'computer' && <Monitors />}
        {id === 'cafeteria' && <Tables />}
      </svg>
      {id === 'computer' && (
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #7cff9b 0 1px, transparent 1px 4px)' }} />
      )}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 35%, transparent 30%, rgb(5 6 15 / .75) 100%)' }} />
    </div>
  )
}

function Desks({ color }: { color: string }) {
  return (
    <g>
      {[60, 380, 1060, 1380].map((x) => (
        <g key={x}>
          <rect x={x} y={170} width={180} height={16} rx={3} fill={color} />
          <rect x={x + 12} y={186} width={10} height={90} fill="#2a1a10" />
          <rect x={x + 158} y={186} width={10} height={90} fill="#2a1a10" />
          {/* chair */}
          <rect x={x + 60} y={120} width={60} height={50} rx={6} fill="#3A8F94" />
          <rect x={x + 60} y={205} width={60} height={12} rx={3} fill="#3A8F94" />
          <rect x={x + 64} y={217} width={6} height={60} fill="#18484c" />
          <rect x={x + 110} y={217} width={6} height={60} fill="#18484c" />
        </g>
      ))}
    </g>
  )
}

function Scroll({ x }: { x: number }) {
  return (
    <g>
      <rect x={x} y={60} width={90} height={110} fill="#d9c08a" />
      <rect x={x - 6} y={52} width={102} height={14} rx={7} fill="#8a6a3a" />
      <rect x={x - 6} y={164} width={102} height={14} rx={7} fill="#8a6a3a" />
    </g>
  )
}

function Shelves() {
  const colors = ['#8a2b2b', '#2b5a8a', '#3a7a4a', '#b08a3a', '#6a3a7a', '#a0522d']
  return (
    <g>
      {[0, 1100].map((x0) => (
        <g key={x0}>
          <rect x={x0} y={0} width={500} height={300} fill="#3b2618" />
          {[20, 110, 200].map((y) => (
            <g key={y}>
              <rect x={x0 + 10} y={y + 76} width={480} height={10} fill="#24160e" />
              {Array.from({ length: 16 }, (_, i) => (
                <rect key={i} x={x0 + 16 + i * 29} y={y + 76 - (50 + (i * 7) % 22)} width={24} height={50 + (i * 7) % 22} fill={colors[(i + y) % colors.length]} />
              ))}
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}

function LabBench() {
  return (
    <g>
      <rect x={0} y={170} width={1600} height={22} fill="#1f2b2b" />
      <rect x={0} y={192} width={1600} height={110} fill="#2f4a4a" />
      {[120, 300, 1180, 1400].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 100 L${x + 20} 100 L${x + 20} 130 L${x + 50} 170 L${x - 30} 170 L${x} 130 Z`} fill={['#7ad89a', '#ffc857', '#ff8a6a', '#9fd3ff'][i]} opacity="0.8" />
          <rect x={x - 2} y={92} width={24} height={10} fill="#ccc" />
        </g>
      ))}
      <rect x={560} y={40} width={480} height={130} fill="#9aa3ad" stroke="#555" strokeWidth={4} />
      <text x={800} y={115} textAnchor="middle" fontFamily="Bungee" fontSize={34} fill="#333">CHEMICALS</text>
    </g>
  )
}

function Monitors() {
  return (
    <g>
      <rect x={0} y={190} width={1600} height={20} fill="#222" />
      {[40, 300, 1080, 1340].map((x) => (
        <g key={x}>
          <rect x={x} y={60} width={220} height={130} rx={8} fill="#1b1b1b" />
          <rect x={x + 12} y={72} width={196} height={100} fill="#06210f" />
          {[0, 1, 2, 3].map((r) => (
            <rect key={r} x={x + 24} y={86 + r * 20} width={60 + ((x + r * 37) % 110)} height={7} fill="#3fdc6e" opacity=".6" />
          ))}
          <rect x={x + 95} y={190} width={30} height={30} fill="#1b1b1b" />
        </g>
      ))}
    </g>
  )
}

function Tables() {
  return (
    <g>
      {[0, 900].map((x) => (
        <g key={x}>
          <rect x={x + 60} y={160} width={640} height={22} rx={6} fill="#c9b48a" />
          <rect x={x + 80} y={182} width={14} height={100} fill="#555" />
          <rect x={x + 666} y={182} width={14} height={100} fill="#555" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={x + 110 + i * 150} y={146} width={70} height={14} rx={4} fill="#e8e1d0" />
              <circle cx={x + 145 + i * 150} cy={146} r={14} fill={['#ffb59f', '#a9f0c0', '#ffd98a', '#bcd2ff'][i]} />
            </g>
          ))}
          <rect x={x + 80} y={220} width={600} height={14} rx={4} fill="#E4572E" />
        </g>
      ))}
    </g>
  )
}
