/* The BIS yard, drawn from photos of the real school: the white building with
   dark trim and its outdoor metal staircase, the wooden walkway with the slide
   and the colourful climbing tower, the basketball court, big trees, and the
   Ala-Too mountains behind. 1600 × 900, so positions in % line up with
   characters placed over it (see YARD in pages/YardPage.tsx). */
import type { ReactNode } from 'react'
import { motion } from 'motion/react'

interface Props {
  /** 0 night, 1 dawn, 2 day */
  time: 0 | 1 | 2
  gateOpen: boolean
  /** Changes every shot so the ball animation replays. */
  shot?: { n: number; made: boolean }
  /** 'cover' fills the screen and keeps the building (left side) in view. */
  fit?: 'contain' | 'cover'
  /** Extra layers drawn on top, in the same 1600 × 900 coordinates. */
  children?: ReactNode
}

const WOOD = '#b0773f'
const WOOD_DARK = '#7d5128'
const GROUND_Y = 760

export function YardScene({ time, gateOpen, shot, fit = 'contain', children }: Props) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio={fit === 'cover' ? 'xMinYMax slice' : 'xMidYMid meet'} className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1030" />
          <stop offset="1" stopColor="#2a3566" />
        </linearGradient>
        <linearGradient id="sky-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b4a8c" />
          <stop offset=".6" stopColor="#f0a27a" />
          <stop offset="1" stopColor="#ffd98a" />
        </linearGradient>
        <linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fb0f0" />
          <stop offset="1" stopColor="#cfeaff" />
        </linearGradient>
        <pattern id="bricks" width="40" height="20" patternUnits="userSpaceOnUse">
          <rect width="40" height="20" fill="#b8896a" />
          <path d="M0 0H40M0 10H40M20 0V10M0 10V20M40 10V20" stroke="#9c6f52" strokeWidth="1.5" />
        </pattern>
        <pattern id="planks" width="24" height="40" patternUnits="userSpaceOnUse">
          <rect width="24" height="40" fill={WOOD} />
          <path d="M0 0V40" stroke={WOOD_DARK} strokeWidth="2" />
        </pattern>
      </defs>

      {/* sky: three layers that fade into each other */}
      <rect width="1600" height="900" fill="url(#sky-night)" />
      <motion.rect width="1600" height="900" fill="url(#sky-dawn)" initial={false} animate={{ opacity: time === 1 ? 1 : 0 }} transition={{ duration: 2 }} />
      <motion.rect width="1600" height="900" fill="url(#sky-day)" initial={false} animate={{ opacity: time === 2 ? 1 : 0 }} transition={{ duration: 2.5 }} />
      <motion.g initial={false} animate={{ opacity: time === 0 ? 1 : 0 }} transition={{ duration: 1.5 }}>
        {[[120, 60], [300, 120], [520, 40], [760, 100], [980, 50], [1180, 130], [1400, 70], [1530, 160], [860, 200], [640, 180]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#fff" opacity=".8" />
        ))}
        <circle cx="1380" cy="150" r="38" fill="#f4f1d6" />
        <circle cx="1394" cy="140" r="34" fill="#0b1030" />
      </motion.g>
      {/* the sun rises over the mountains */}
      <motion.circle cx="1180" r="60" fill="#fff1a8" initial={false} animate={{ cy: time === 0 ? 640 : time === 1 ? 470 : 230, opacity: time === 0 ? 0 : 1 }} transition={{ duration: 2.5 }} />

      {/* Ala-Too mountains */}
      <g>
        <path d="M0 560 L140 420 L230 480 L380 330 L520 470 L640 380 L780 500 L930 340 L1080 470 L1230 360 L1380 480 L1500 400 L1600 460 V620 H0 Z" fill={time === 2 ? '#7e93b8' : time === 1 ? '#6a6f9c' : '#2b3460'} />
        <path d="M380 330 L340 370 L365 365 L385 385 L410 360 L430 372 Z M930 340 L890 380 L918 372 L935 392 L958 368 L975 378 Z M1230 360 L1195 395 L1220 388 L1238 405 L1258 384 L1272 392 Z M640 380 L612 408 L635 402 L650 415 L668 400 Z" fill={time === 0 ? '#c9d0ea' : '#fff'} opacity=".9" />
      </g>

      {/* distant houses and trees */}
      {[[700, 600, 70], [780, 590, 60], [1100, 600, 80], [1180, 590, 60]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill={time === 0 ? '#1d3a2a' : '#4f8a4a'} />
      ))}

      {/* the colourful climbing wall by the main entrance */}
      <g opacity={time === 0 ? 0.55 : 1}>
        <rect x="850" y="610" width="220" height="150" fill="#fff" />
        {[
          ['M850 610 L930 610 L850 690 Z', '#e53935'],
          ['M930 610 L1010 610 L960 690 Z', '#ffc61a'],
          ['M1010 610 L1070 610 L1070 680 Z', '#2f63c9'],
          ['M850 690 L930 610 L960 690 L900 760 L850 760 Z', '#2f63c9'],
          ['M960 690 L1010 610 L1070 680 L1030 760 L960 760 Z', '#e53935'],
          ['M900 760 L960 690 L960 760 Z', '#3f8f3a'],
          ['M1030 760 L1070 680 L1070 760 Z', '#ef7d2a'],
        ].map(([d, c]) => (
          <path key={d} d={d} fill={c} stroke="#fff" strokeWidth="4" />
        ))}
        {[[880, 640], [950, 640], [1040, 640], [900, 720], [990, 700], [1050, 730], [940, 740]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={(x + y) % 3 ? '#7a3fa0' : '#2b2f36'} />
        ))}
      </g>

      {/* ground: brick paving + court */}
      <rect y={GROUND_Y} width="1600" height="140" fill="url(#bricks)" />
      <rect x="560" y={GROUND_Y} width="1040" height="140" fill={time === 0 ? '#8d8f95' : '#c9c8c3'} />
      <path d={`M560 ${GROUND_Y + 50} H1600 M1060 ${GROUND_Y} V900`} stroke="#fff" strokeWidth="4" opacity=".8" />
      <ellipse cx="1060" cy={GROUND_Y + 70} rx="90" ry="40" fill="none" stroke="#fff" strokeWidth="4" opacity=".8" />
      <path d={`M1250 ${GROUND_Y} Q1330 ${GROUND_Y + 90} 1600 ${GROUND_Y + 110}`} fill="none" stroke="#ffc61a" strokeWidth="5" opacity=".9" />

      {/* big trees by the building and the court */}
      <circle cx="470" cy="470" r="120" fill={time === 0 ? '#183522' : '#3f7d3a'} />
      <circle cx="540" cy="400" r="90" fill={time === 0 ? '#1d3f29' : '#4c8f45'} />
      <rect x="480" y="520" width="22" height="240" fill="#5a3b22" />
      <circle cx="1500" cy="440" r="130" fill={time === 0 ? '#183522' : '#3f7d3a'} />
      <rect x="1490" y="520" width="22" height="240" fill="#5a3b22" />

      {/* the school building: white, dark grey trim */}
      <g>
        <rect x="0" y="150" width="380" height={GROUND_Y - 150} fill={time === 0 ? '#c7ccd6' : '#f1f2f2'} />
        <rect x="0" y="140" width="392" height="26" fill="#3a3f47" />
        <rect x="0" y="420" width="420" height="14" fill="#3a3f47" />
        {/* windows; one is lit at night */}
        {[[60, 220], [200, 220], [60, 500], [200, 500], [60, 630]].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y} width="80" height="70" fill={time === 0 ? (i === 1 ? '#ffd76a' : '#1e2540') : '#2d3a4f'} stroke="#3a3f47" strokeWidth="6" />
            <path d={`M${x + 40} ${y}V${y + 70}`} stroke="#3a3f47" strokeWidth="4" />
          </g>
        ))}
        {/* air-conditioning boxes, like the real wall */}
        <rect x="250" y="320" width="44" height="30" fill="#e2e4e7" stroke="#9aa0a8" strokeWidth="3" />
        <rect x="250" y="600" width="44" height="30" fill="#e2e4e7" stroke="#9aa0a8" strokeWidth="3" />
        {/* balcony door (where the exit leads) */}
        <rect x="300" y="320" width="56" height="100" fill="#26303f" />
        <rect x="304" y="324" width="48" height="96" fill={time === 0 ? '#ffd76a' : '#4d6a8a'} opacity=".9" />
        {/* balcony platform + railing */}
        <rect x="300" y="420" width="150" height="12" fill="#5c636d" />
        <path d="M300 380 H450 M300 420 V380 M330 420 V380 M360 420 V380 M390 420 V380 M420 420 V380 M450 420 V380" stroke="#8a929c" strokeWidth="4" />
      </g>

      {/* outdoor metal staircase down to the yard */}
      <g>
        <path d={stairsPath(450, 432, 580, GROUND_Y, 12)} fill="#6b737e" stroke="#4a5059" strokeWidth="3" />
        <path d={`M450 380 L580 ${GROUND_Y - 48}`} stroke="#9aa2ad" strokeWidth="6" strokeLinecap="round" />
        <path d={`M580 ${GROUND_Y - 48} V${GROUND_Y}`} stroke="#9aa2ad" strokeWidth="5" />
      </g>

      {/* wooden walkway (the yard bridge) */}
      <g>
        {[620, 760, 900, 1040, 1180].map((x) => (
          <rect key={x} x={x - 8} y="540" width="16" height={GROUND_Y - 540} fill={WOOD_DARK} />
        ))}
        <rect x="610" y="530" width="600" height="22" fill="url(#planks)" stroke={WOOD_DARK} strokeWidth="3" />
        <rect x="610" y="488" width="600" height="42" fill={WOOD} opacity=".92" />
        <path d="M610 488 H1210" stroke={WOOD_DARK} strokeWidth="5" />
        {Array.from({ length: 21 }, (_, i) => (
          <path key={i} d={`M${614 + i * 29} 488 V530`} stroke={WOOD_DARK} strokeWidth="3" />
        ))}
        {/* ladder up from the court */}
        <g stroke={WOOD_DARK} strokeWidth="6">
          <path d={`M610 ${GROUND_Y} L640 540 M650 ${GROUND_Y} L680 540`} />
          {Array.from({ length: 7 }, (_, i) => {
            const t = (i + 1) / 8
            const y = GROUND_Y - (GROUND_Y - 540) * t
            return <path key={i} d={`M${610 + 30 * t} ${y} H${650 + 30 * t}`} />
          })}
        </g>
      </g>

      {/* the slide, from the walkway down to the court */}
      <path d={`M800 540 C 860 560, 880 700, 980 ${GROUND_Y - 8} L 1000 ${GROUND_Y} L 980 ${GROUND_Y + 4} C 870 720, 840 590, 790 556 Z`} fill="#e9edf2" stroke="#9aa2ad" strokeWidth="4" />

      {/* the colourful climbing tower */}
      <g>
        <rect x="1200" y="420" width="110" height={GROUND_Y - 420} fill="#3a3f47" />
        <rect x="1210" y="430" width="90" height="80" fill="#ffc61a" />
        <rect x="1210" y="520" width="90" height="80" fill="#2f63c9" />
        <rect x="1210" y="610" width="90" height="70" fill="#ef7d2a" />
        <rect x="1210" y="690" width="90" height="70" fill="#5fbf63" />
        <path d="M1190 420 L1255 370 L1320 420 Z" fill="#c8402e" />
        <path d="M1225 470 H1285 M1225 560 H1285 M1225 645 H1285" stroke="#fff" strokeWidth="6" opacity=".7" />
      </g>

      {/* basketball hoop */}
      <g>
        <rect x="1436" y="470" width="12" height={GROUND_Y - 470} fill="#4a5059" />
        <rect x="1372" y="430" width="90" height="60" fill="#fff" stroke="#4a5059" strokeWidth="5" />
        <rect x="1400" y="452" width="34" height="26" fill="none" stroke="#c8402e" strokeWidth="4" />
        <ellipse cx="1394" cy="492" rx="26" ry="6" fill="none" stroke="#ef5a1a" strokeWidth="6" />
        <path d="M1370 494 L1380 530 M1394 498 L1394 534 M1418 494 L1408 530" stroke="#fff" strokeWidth="2.5" />
      </g>
      {shot && <Ball key={shot.n} made={shot.made} />}

      {/* gate to the street */}
      <g>
        <rect x="1530" y="560" width="14" height="200" fill="#2b2f36" />
        <motion.g style={{ transformOrigin: '1544px 660px', transformBox: 'view-box' }} initial={false} animate={{ scaleX: gateOpen ? 0.12 : 1 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}>
          <rect x="1544" y="580" width="56" height="180" fill="none" stroke="#2b2f36" strokeWidth="6" />
          {[1556, 1568, 1580, 1592].map((x) => (
            <path key={x} d={`M${x} 580 V760`} stroke="#2b2f36" strokeWidth="4" />
          ))}
        </motion.g>
        <text x="1565" y="548" textAnchor="middle" fontFamily="Bungee, sans-serif" fontSize="22" fill={time === 0 ? '#ffd76a' : '#1a2a5c'}>
          EXIT
        </text>
      </g>
      {children}
    </svg>
  )
}

function stairsPath(x0: number, y0: number, x1: number, y1: number, steps: number) {
  const dx = (x1 - x0) / steps
  const dy = (y1 - y0) / steps
  let d = `M${x0} ${y0}`
  for (let i = 0; i < steps; i++) d += ` H${x0 + dx * (i + 1)} V${y0 + dy * (i + 1)}`
  return `${d} L${x0} ${y0 + 22} Z`
}

/** Shot from the court spot (≈ 1312, 690). Made: drops through the rim. Missed: clanks off. */
function Ball({ made }: { made: boolean }) {
  const cx = made ? [1312, 1350, 1394, 1394, 1400] : [1312, 1350, 1408, 1450, 1480]
  const cy = made ? [690, 400, 470, 520, 750] : [690, 400, 480, 440, 748]
  return (
    <motion.circle r="16" fill="#ef7d2a" stroke="#7a3410" strokeWidth="3" initial={{ cx: 1312, cy: 690 }} animate={{ cx, cy }} transition={{ duration: 1.3, times: [0, 0.45, 0.7, 0.82, 1], ease: 'easeInOut' }} />
  )
}
