/* A long school corridor in one-point perspective, drawn in SVG.
   `children` are placed at the far end of the hallway (for Mr. Kevin). */
import type { ReactNode } from 'react'

const VP = { x: 800, y: 430 }
const BACK = { x0: 690, x1: 910, y0: 345, y1: 525 } // far wall

// project a point on the left/right wall at depth z (1 = near)
const px = (side: -1 | 1, z: number) => VP.x + (side * 800) / z
const py = (y0: number, z: number) => VP.y + (y0 - VP.y) / z

function lockers(side: -1 | 1) {
  const out: ReactNode[] = []
  const top = 250
  const bottom = 780
  let z = 1.15
  let i = 0
  while (z < 6.6) {
    const z2 = z + 0.42
    const xa = px(side, z)
    const xb = px(side, z2)
    const pts = `${xa},${py(top, z)} ${xb},${py(top, z2)} ${xb},${py(bottom, z2)} ${xa},${py(bottom, z)}`
    const shade = i % 2 ? '#2f7a7f' : '#3A8F94'
    out.push(<polygon key={`l${side}${i}`} points={pts} fill={shade} stroke="#18484c" strokeWidth={2 / z} />)
    // vents
    for (let v = 0; v < 3; v++) {
      const vy = 300 + v * 22
      out.push(
        <line
          key={`v${side}${i}${v}`}
          x1={xa + (xb - xa) * 0.25}
          y1={py(vy, z + 0.1)}
          x2={xa + (xb - xa) * 0.75}
          y2={py(vy, z + 0.32)}
          stroke="#1d5559"
          strokeWidth={3 / z}
        />,
      )
    }
    // handle
    out.push(<circle key={`h${side}${i}`} cx={xa + (xb - xa) * 0.8} cy={py(520, z + 0.35)} r={6 / z} fill="#cfe6e8" />)
    // classroom door every few lockers
    z = z2
    i++
    if (i === 5 || i === 11) {
      const d2 = z + 0.75
      const da = px(side, z)
      const db = px(side, d2)
      out.push(
        <polygon
          key={`d${side}${i}`}
          points={`${da},${py(180, z)} ${db},${py(180, d2)} ${db},${py(790, d2)} ${da},${py(790, z)}`}
          fill="#6b4a35"
          stroke="#3b2618"
          strokeWidth={3 / z}
        />,
        <polygon
          key={`dw${side}${i}`}
          points={`${da + (db - da) * 0.2},${py(260, z + 0.15)} ${da + (db - da) * 0.8},${py(260, z + 0.6)} ${da + (db - da) * 0.8},${py(420, z + 0.6)} ${da + (db - da) * 0.2},${py(420, z + 0.15)}`}
          fill="#ffd98a"
          opacity="0.55"
        />,
      )
      z = d2 + 0.1
    }
  }
  return out
}

export function HallwayScene({ children, className = '', beam = false }: { children?: ReactNode; className?: string; beam?: boolean }) {
  return (
    <div className={`overflow-hidden ${className || "relative"}`}>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="hs-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b2030" />
            <stop offset="1" stopColor="#5a4334" />
          </linearGradient>
          <linearGradient id="hs-ceil" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#1a1f3a" />
            <stop offset="1" stopColor="#0e1024" />
          </linearGradient>
          <radialGradient id="hs-lamp" cx="0.5" cy="0" r="1">
            <stop offset="0" stopColor="#ffd98a" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hs-dark" cx="0.5" cy="0.48" r="0.75">
            <stop offset="0.25" stopColor="#05060f" stopOpacity="0" />
            <stop offset="1" stopColor="#05060f" stopOpacity="0.9" />
          </radialGradient>
        </defs>

        {/* ceiling, floor, walls */}
        <polygon points={`0,0 1600,0 ${BACK.x1},${BACK.y0} ${BACK.x0},${BACK.y0}`} fill="url(#hs-ceil)" />
        <polygon points={`0,900 1600,900 ${BACK.x1},${BACK.y1} ${BACK.x0},${BACK.y1}`} fill="url(#hs-floor)" />
        {/* floor tiles */}
        {Array.from({ length: 11 }, (_, i) => {
          const x = -400 + i * 240
          return <line key={`ft${i}`} x1={x} y1={900} x2={VP.x + (x - VP.x) * 0.14} y2={BACK.y1} stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
        })}
        {[1.1, 1.5, 2, 2.8, 4].map((z) => (
          <line key={`fz${z}`} x1={0} y1={py(900, z)} x2={1600} y2={py(900, z)} stroke="#000" strokeOpacity="0.15" strokeWidth={3 / z} />
        ))}
        <polygon points={`0,0 ${BACK.x0},${BACK.y0} ${BACK.x0},${BACK.y1} 0,900`} fill="#2e3a5c" />
        <polygon points={`1600,0 ${BACK.x1},${BACK.y0} ${BACK.x1},${BACK.y1} 1600,900`} fill="#27324f" />
        {lockers(-1)}
        {lockers(1)}

        {/* far wall with the exit doors (chained shut) */}
        <rect x={BACK.x0} y={BACK.y0} width={BACK.x1 - BACK.x0} height={BACK.y1 - BACK.y0} fill="#1b2240" />
        <rect x="742" y="398" width="116" height="127" fill="#3c2a20" stroke="#1a110b" strokeWidth="3" />
        <line x1="800" y1="398" x2="800" y2="525" stroke="#1a110b" strokeWidth="3" />
        <rect x="754" y="408" width="38" height="40" fill="#9fb6ff" opacity="0.25" />
        <rect x="808" y="408" width="38" height="40" fill="#9fb6ff" opacity="0.25" />
        <path d="M770 470 L830 480 M770 480 L830 470" stroke="#9aa0a8" strokeWidth="4" />
        <rect x="790" y="466" width="20" height="18" rx="3" fill="#c9a23a" stroke="#6b5212" strokeWidth="2" />
        <rect x="770" y="370" width="60" height="20" rx="2" fill="#7a1d12" />
        <text x="800" y="385" textAnchor="middle" fontFamily="Bungee" fontSize="14" fill="#ff8a6a">EXIT</text>

        {/* ceiling lamps */}
        {[1.25, 2, 3.4].map((z, i) => {
          const w = 260 / z
          const y = py(40, z)
          return (
            <g key={`lamp${z}`} className={i === 1 ? 'flicker' : undefined}>
              <polygon points={`${VP.x - w},${y + 260 / z} ${VP.x + w},${y + 260 / z} ${VP.x + w * 3},${py(900, z * 0.92)} ${VP.x - w * 3},${py(900, z * 0.92)}`} fill="url(#hs-lamp)" opacity="0.5" />
              <rect x={VP.x - w} y={y + 240 / z} width={w * 2} height={20 / z} rx={4 / z} fill="#fff1c9" />
            </g>
          )
        })}

        {beam && (
          <g style={{ transformOrigin: '812px 450px', animation: 'hs-sweep 5s ease-in-out infinite' }}>
            <polygon points="812,450 560,900 1060,900" fill="#ffe6a0" opacity="0.22" />
            <polygon points="812,450 680,900 940,900" fill="#ffe6a0" opacity="0.18" />
          </g>
        )}
        <style>{`@keyframes hs-sweep { 0%,100% { transform: rotate(-22deg) } 50% { transform: rotate(22deg) } } @media (prefers-reduced-motion: reduce) { g { animation: none !important } }`}</style>
        {children && (
          <foreignObject x="740" y="372" width="120" height="160">
            <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center' }}>{children}</div>
          </foreignObject>
        )}
        <rect width="1600" height="900" fill="url(#hs-dark)" pointerEvents="none" />
      </svg>
    </div>
  )
}
