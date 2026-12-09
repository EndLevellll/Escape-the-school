/* The player: a student in a house-coloured hoodie (teal before a house is picked) with a yellow backpack and a flashlight.
   Side view. `facing` flips the drawing; `walking` swings the legs. */

import type { HouseId } from '../../data/school'

/** Hoodie colours: Snow Leopards white, Piranhas green, Phoenixes orange. */
const HOODIES: Record<HouseId | 'none', { main: string; shade: string }> = {
  'snow-leopards': { main: '#f4f6f9', shade: '#c5ccd8' },
  piranhas: { main: '#2fa37a', shade: '#1f7a5a' },
  phoenixes: { main: '#f07a2a', shade: '#c4561a' },
  none: { main: '#3A8F94', shade: '#2c7276' },
}

interface Props {
  house?: HouseId | null
  facing?: 'left' | 'right'
  walking?: boolean
  className?: string
}

export function Student({ house = null, facing = 'right', walking = false, className }: Props) {
  const hoodie = HOODIES[house ?? 'none']
  return (
    <svg
      viewBox="0 0 60 90"
      className={className}
      role="img"
      aria-label="You, the student"
      style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined, overflow: 'visible' }}
    >
      <style>{`
        @keyframes legA { 0%,100% { transform: rotate(18deg) } 50% { transform: rotate(-18deg) } }
        @keyframes legB { 0%,100% { transform: rotate(-18deg) } 50% { transform: rotate(18deg) } }
        @keyframes bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2px) } }
        .st-walk .st-a { animation: legA .42s linear infinite; }
        .st-walk .st-b { animation: legB .42s linear infinite; }
        .st-walk .st-body { animation: bob .21s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .st-walk .st-a, .st-walk .st-b, .st-walk .st-body { animation: none } }
      `}</style>
      <g className={walking ? 'st-walk' : undefined}>
        {/* legs */}
        <g className="st-b" style={{ transformOrigin: '30px 62px' }}>
          <rect x="26" y="60" width="8" height="24" rx="3" fill="#24304f" />
          <rect x="25" y="82" width="12" height="6" rx="3" fill="#eee" />
        </g>
        <g className="st-a" style={{ transformOrigin: '30px 62px' }}>
          <rect x="26" y="60" width="8" height="24" rx="3" fill="#2f3d63" />
          <rect x="25" y="82" width="12" height="6" rx="3" fill="#fff" />
        </g>
        <g className="st-body">
          {/* backpack */}
          <rect x="12" y="32" width="12" height="22" rx="4" fill="#FFC857" stroke="#b77d1c" strokeWidth="1.5" />
          {/* hoodie */}
          <path d="M20 34 C20 28 26 26 30 26 C36 26 42 29 42 36 L42 62 L20 62 Z" fill={hoodie.main} stroke={hoodie.shade} strokeWidth="0.8" />
          <path d="M20 34 C22 30 24 29 26 29 L26 62 L20 62 Z" fill={hoodie.shade} />
          {/* arm holding flashlight */}
          <path d="M32 38 L46 44" stroke={hoodie.main} strokeWidth="7" strokeLinecap="round" />
          <circle cx="47" cy="45" r="3.5" fill="#E9B597" />
          <rect x="47" y="41" width="9" height="6" rx="1.5" fill="#444" transform="rotate(12 47 41)" />
          {/* head */}
          <circle cx="32" cy="17" r="11" fill="#E9B597" />
          {/* hair */}
          <path d="M21 15 C21 5 30 2 36 4 C42 6 45 11 43 16 C40 12 35 11 31 12 C27 13 24 16 21 15 Z" fill="#2a1d18" />
          {/* eye + mouth */}
          <circle cx="38" cy="17" r="1.6" fill="#1b1b1b" />
          <path d="M37 23 Q39.5 24 41 22" stroke="#7a3a2e" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          {/* hood */}
          <path d="M22 26 C20 30 21 34 24 35" stroke={hoodie.shade} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}
