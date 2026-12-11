/* The background of each room, drawn from photos of the real
   Bishkek International School: white walls, square ceiling lights,
   light plywood furniture, grey speckled floors, and each room's own
   details (yellow library chairs, green ICT chairs, E-centre 1's
   mint chairs and brown doors, the cafeteria's world flags…). */
import type { ReactNode } from 'react'
import type { LevelId } from '../../game/types'

const PLY = '#e2c79a'
const PLY_DARK = '#c4a573'
const PLY_EDGE = '#a98a5c'
const WALL = '#f3f4f5'
const FLOOR = '#a7aab0'

export function RoomScene({ id }: { id: LevelId }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0 overflow-hidden bg-[#f3f4f5]">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <RoomArt id={id} />
      </svg>
      {/* soft shade at the edges so the cards in front stand out */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgb(20 23 46 / .28) 100%)' }} />
    </div>
  )
}

/** The room picture itself (1600x900 scene units), for the background and for looking around. */
export function RoomArt({ id }: { id: LevelId }) {
  return (
    <>
        <defs>
          <pattern id="speckle" width="18" height="18" patternUnits="userSpaceOnUse">
            <rect width="18" height="18" fill={FLOOR} />
            <circle cx="3" cy="4" r="1.2" fill="#8d9096" />
            <circle cx="12" cy="9" r="1" fill="#c4c6ca" />
            <circle cx="7" cy="15" r="1.1" fill="#92959b" />
          </pattern>
          <pattern id="laminate" width="160" height="26" patternUnits="userSpaceOnUse">
            <rect width="160" height="26" fill="#dcc7a2" />
            <path d="M0 26H160M60 0V26" stroke="#c4ad86" strokeWidth="2" />
          </pattern>
          <linearGradient id="outside" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bfe3ff" />
            <stop offset="1" stopColor="#e8f6ff" />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill={WALL} />
        {SCENES[id]}
        <Ceiling />
    </>
  )
}

/* ---------- shared pieces ---------- */

function Ceiling() {
  return (
    <g>
      <rect width="1600" height="70" fill="#fbfbfc" />
      <path d="M0 70H1600" stroke="#d9dbde" strokeWidth="4" />
      {[220, 620, 980, 1380].map((x) => (
        <rect key={x} x={x - 60} y="22" width="120" height="30" rx="3" fill="#fff" stroke="#d0d3d8" strokeWidth="3" />
      ))}
    </g>
  )
}

function Floor({ y = 660, fill = 'url(#speckle)' }: { y?: number; fill?: string }) {
  return (
    <g>
      <rect y={y} width="1600" height={900 - y} fill={fill} />
      <rect y={y - 10} width="1600" height="10" fill="#8f939a" />
    </g>
  )
}

function Window({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="url(#outside)" stroke="#7a4a2e" strokeWidth="10" />
      {/* willow trees outside, like the real view */}
      <ellipse cx={x + w * 0.35} cy={y + h * 0.75} rx={w * 0.4} ry={h * 0.45} fill="#8fbf5e" />
      <ellipse cx={x + w * 0.75} cy={y + h * 0.8} rx={w * 0.3} ry={h * 0.35} fill="#76a94c" />
      <path d={`M${x + w / 2} ${y}V${y + h}`} stroke="#7a4a2e" strokeWidth="8" />
      <rect x={x - 12} y={y + h} width={w + 24} height="14" fill="#fff" stroke="#d0d3d8" strokeWidth="2" />
    </g>
  )
}

function AirCon({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="150" height="46" rx="8" fill="#fff" stroke="#cfd2d7" strokeWidth="3" />
      <path d={`M${x + 14} ${y + 34}H${x + 136}`} stroke="#cfd2d7" strokeWidth="3" />
    </g>
  )
}

function Chair({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  // plastic shell chair on metal legs, seen from the front
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-34 -70 Q0 -84 34 -70 L30 -20 L-30 -20 Z" fill={color} />
      <path d="M-38 -22 H38 L32 0 H-32 Z" fill={color} />
      <path d="M-26 0 L-32 64 M26 0 L32 64 M-14 0 L-10 64 M14 0 L10 64" stroke="#9aa0a8" strokeWidth="5" />
    </g>
  )
}

function PlyTable({ x, y, w, round = false }: { x: number; y: number; w: number; round?: boolean }) {
  if (round)
    return (
      <g>
        <ellipse cx={x} cy={y} rx={w / 2} ry={w / 7} fill={PLY} stroke={PLY_EDGE} strokeWidth="4" />
        <rect x={x - 8} y={y + 6} width="16" height="96" fill="#9aa0a8" />
      </g>
    )
  return (
    <g>
      <rect x={x} y={y} width={w} height="22" fill={PLY} stroke={PLY_EDGE} strokeWidth="4" />
      <rect x={x + 16} y={y + 22} width="12" height="100" fill="#9aa0a8" />
      <rect x={x + w - 28} y={y + 22} width="12" height="100" fill="#9aa0a8" />
    </g>
  )
}

function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-50, -25, 0, 25, 50].map((a, i) => (
        <path key={i} d={`M0 0 Q${a * 0.6} -60 ${a * 1.4} -${110 + (i % 2) * 30}`} stroke="#3f8f3a" strokeWidth="9" fill="none" strokeLinecap="round" />
      ))}
      {[-60, -30, 10, 40, 70].map((a, i) => (
        <ellipse key={i} cx={a} cy={-90 - (i % 3) * 20} rx="26" ry="11" fill="#4ea845" transform={`rotate(${a / 2} ${a} ${-90 - (i % 3) * 20})`} />
      ))}
    </g>
  )
}

function Books({ x, y, w }: { x: number; y: number; w: number }) {
  const colors = ['#c8402e', '#2f63c9', '#ffc61a', '#3f8f3a', '#ef7d2a', '#6a3fa0', '#1f3f8f', '#e9e2d0']
  const out: ReactNode[] = []
  let cx = x
  let i = 0
  while (cx < x + w - 12) {
    const bw = 10 + ((i * 7) % 9)
    const bh = 54 + ((i * 13) % 18)
    out.push(<rect key={i} x={cx} y={y - bh} width={bw} height={bh} fill={colors[(i * 5) % colors.length]} />)
    cx += bw + 2
    i++
  }
  return <g>{out}</g>
}

function Bookcase({ x, w, letters }: { x: number; w: number; letters?: string[] }) {
  const shelves = [250, 350, 450, 550, 650]
  return (
    <g>
      <rect x={x} y="150" width={w} height="520" fill={PLY} stroke={PLY_EDGE} strokeWidth="5" />
      {shelves.map((y, i) => (
        <g key={y}>
          <Books x={x + 10} y={y} w={w - 20} />
          <rect x={x} y={y} width={w} height="10" fill={PLY_DARK} />
          {letters?.[i] && (
            <g>
              <rect x={x + w / 2 - 18} y={y - 40} width="36" height="30" fill={['#ffc61a', '#2f63c9', '#c8402e'][i % 3]} />
              <text x={x + w / 2} y={y - 17} textAnchor="middle" fontFamily="Bungee, sans-serif" fontSize="22" fill="#fff">{letters[i]}</text>
            </g>
          )}
        </g>
      ))}
    </g>
  )
}

/* ---------- the six rooms ---------- */

const SCENES: Record<LevelId, ReactNode> = {
  // An ordinary BIS classroom: whiteboard, brown-framed windows, plywood desks, blue chairs.
  math: (
    <g>
      <Window x={60} y={170} w={300} h={300} />
      <AirCon x={1300} y={110} />
      <rect x="1270" y="220" width="260" height="190" fill="#c9a77a" stroke="#8a6a44" strokeWidth="8" />
      {['#ffd98a', '#a9f0c0', '#bcd2ff', '#ffb59f', '#fff'].map((c, i) => (
        <rect key={i} x={1290 + (i % 3) * 78} y={238 + Math.floor(i / 3) * 84} width="62" height="70" fill={c} transform={`rotate(${(i % 2) * 6 - 3} ${1320 + (i % 3) * 78} ${270 + Math.floor(i / 3) * 84})`} />
      ))}
      <rect x="470" y="150" width="660" height="330" fill="#fdfefe" stroke="#b9bec6" strokeWidth="10" />
      <Floor />
      <rect x="80" y="520" width="260" height="60" fill="#fff" stroke="#d6d9dd" strokeWidth="3" />
      {[100, 140, 180, 220, 260, 300].map((x) => (
        <path key={x} d={`M${x} 525V575`} stroke="#d6d9dd" strokeWidth="3" />
      ))}
      {/* teacher's desk with a drawer, in front of the whiteboard */}
      <rect x="560" y="570" width="440" height="22" fill={PLY_DARK} stroke={PLY_EDGE} strokeWidth="4" />
      <rect x="580" y="592" width="400" height="104" fill={PLY} stroke={PLY_EDGE} strokeWidth="4" />
      <rect x="610" y="610" width="150" height="46" fill={PLY_DARK} stroke={PLY_EDGE} strokeWidth="3" />
      <rect x="668" y="628" width="34" height="8" rx="4" fill="#8a6a44" />
      <rect x="620" y="548" width="120" height="22" fill="#fff" stroke="#d6d9dd" strokeWidth="2" transform="rotate(-3 680 560)" />
      <rect x="860" y="530" width="34" height="40" rx="4" fill="#ffc61a" stroke="#b77d1c" strokeWidth="3" />
      {/* blue recycling bin */}
      <path d="M1104 600 H1186 L1176 704 H1114 Z" fill="#2f63c9" stroke="#1f3f8f" strokeWidth="4" />
      <rect x="1100" y="592" width="90" height="14" rx="4" fill="#1f3f8f" />
      <path d="M1136 640 l9 -14 l9 14 M1140 650 h10" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
      <PlyTable x={40} y={720} w={360} />
      <PlyTable x={1200} y={720} w={360} />
      {[130, 300, 1290, 1460].map((x) => (
        <Chair key={x} x={x} y={826} color="#2f63c9" />
      ))}
    </g>
  ),

  // History is in E-centre 1: white walls, a brown double door, a plywood
  // cabinet with glass doors (holding the globe and the Greek vase), the
  // learner-profile banner, an open door onto the E-centre's wooden stairs,
  // and two long plywood tables with mint-green chairs.
  history: (
    <g>
      {/* radiator cover and glass-front cabinet */}
      <rect x="20" y="420" width="170" height="240" fill="#f4f5f7" stroke="#d0d3d8" strokeWidth="4" />
      <rect x="34" y="436" width="142" height="208" fill="url(#speckle)" opacity=".25" />
      <rect x="200" y="170" width="270" height="490" fill={PLY} stroke={PLY_EDGE} strokeWidth="5" />
      <rect x="214" y="186" width="116" height="250" fill="#e8f1f4" stroke={PLY_EDGE} strokeWidth="4" />
      <rect x="340" y="186" width="116" height="250" fill="#e8f1f4" stroke={PLY_EDGE} strokeWidth="4" />
      <path d="M214 310 H456" stroke={PLY_EDGE} strokeWidth="4" />
      <circle cx="272" cy="268" r="34" fill="#2f63c9" />
      <path d="M252 256 q14 -14 30 0 q8 22 -14 30 z M280 276 q14 0 18 14 q-14 8 -18 -14 z" fill="#c9b38a" />
      <path d="M272 302 V310" stroke="#7a4a2e" strokeWidth="6" />
      <path d="M398 306 q-30 -22 -14 -58 q-10 -8 0 -18 h28 q10 10 0 18 q16 36 -14 58 z" fill="#c2662d" />
      <path d="M382 270 h32" stroke="#1e1e1e" strokeWidth="5" />
      <rect x="230" y="380" width="80" height="16" fill="#7cc34a" />
      <rect x="352" y="390" width="70" height="12" fill="#c8402e" />
      <path d="M332 470 V520 M348 470 V520" stroke="#8d939b" strokeWidth="5" strokeLinecap="round" />
      <path d="M200 450 H470" stroke={PLY_EDGE} strokeWidth="4" />

      {/* world map and timeline posters */}
      <rect x="500" y="200" width="200" height="120" fill="#bfe3ff" stroke="#3a3f47" strokeWidth="4" />
      <path d="M520 240 q20 -16 44 -4 q10 16 -4 30 q-14 20 -6 40 q-16 4 -22 -14 q-22 -22 -12 -52 z M590 232 q30 -12 56 0 q14 12 0 22 q-10 8 -8 26 q-14 14 -22 0 q-8 -22 -26 -48 z M650 236 q30 -10 40 8 q4 20 -20 24 q-16 0 -20 -32 z" fill="#8fc46a" />
      <rect x="900" y="240" width="210" height="120" fill="#fff8e6" stroke="#8a6a44" strokeWidth="4" />
      <path d="M916 300 H1094" stroke="#3a3f47" strokeWidth="4" />
      {[930, 975, 1020, 1065, 1088].map((x, k) => (
        <g key={x}>
          <circle cx={x} cy="300" r="7" fill={['#c8402e', '#ffc61a', '#2f63c9', '#3f8f3a', '#ef7d2a'][k]} />
          <text x={x} y={k % 2 ? 336 : 278} textAnchor="middle" fontFamily="Patrick Hand, cursive" fontSize="15" fill="#3a3f47">{['3000 BC', '500 BC', '1066', '1492', '1945'][k]}</text>
        </g>
      ))}

      {/* brown double door with a poster in the glass */}
      <rect x="640" y="250" width="230" height="410" fill="#6b3d22" />
      <rect x="656" y="266" width="108" height="300" fill="#e9eef2" />
      <rect x="780" y="266" width="74" height="300" fill="#dfe6ec" />
      <rect x="676" y="290" width="68" height="90" fill="#fff" stroke="#c6cbd2" strokeWidth="2" />
      <circle cx="710" cy="320" r="16" fill="#3a3f47" />
      <rect x="676" y="400" width="68" height="60" fill="#c8402e" opacity=".7" />
      <rect x="766" y="420" width="10" height="40" rx="3" fill="#cfd3d8" />

      {/* learner-profile banner and small posters */}
      <rect x="1140" y="230" width="100" height="250" fill="#1f7a3a" stroke="#14532a" strokeWidth="3" />
      {[['#2f63c9', 290], ['#ffc61a', 350], ['#c8402e', 410]].map(([c, y]) => (
        <circle key={y as number} cx="1190" cy={y as number} r="22" fill={c as string} />
      ))}
      <rect x="980" y="390" width="60" height="80" fill="#2f63c9" />
      <rect x="1050" y="390" width="60" height="80" fill="#e8eef8" stroke="#c6cbd2" strokeWidth="2" />

      {/* wall clock */}
      <circle cx="1330" cy="160" r="32" fill="#fff" stroke="#8d939b" strokeWidth="6" />
      <path d="M1330 160 V138 M1330 160 L1346 168" stroke="#1e1e1e" strokeWidth="4" strokeLinecap="round" />

      {/* open door onto the E-centre's wooden stairs */}
      <rect x="1280" y="240" width="230" height="420" fill="#6b3d22" />
      <rect x="1296" y="256" width="198" height="404" fill="#eceef0" />
      {Array.from({ length: 7 }, (_, k) => (
        <g key={k}>
          <rect x={1300 + k * 26} y={640 - k * 50} width="70" height="14" fill="#e0a65a" />
          <rect x={1300 + k * 26} y={654 - k * 50} width="70" height="6" fill="#2b2f36" />
        </g>
      ))}
      <path d="M1300 600 L1490 290" stroke="#2b2f36" strokeWidth="8" />
      <path d="M1286 250 L1232 300 V660 L1286 660 Z" fill="#7a4a2e" opacity=".85" />
      <rect x="1520" y="440" width="66" height="84" fill="#c8402e" />
      <rect x="1530" y="452" width="46" height="8" fill="#fff" opacity=".8" />

      <Floor />
      {/* two long plywood tables running to the back of the room */}
      <path d="M140 900 L560 900 L600 690 L470 690 Z" fill={PLY} stroke={PLY_EDGE} strokeWidth="5" />
      <path d="M980 900 L1480 900 L1080 690 L960 690 Z" fill={PLY} stroke={PLY_EDGE} strokeWidth="5" />
      {[[400, 770, 0.62], [300, 870, 0.82], [650, 770, 0.62], [690, 880, 0.85], [910, 770, 0.62], [880, 885, 0.85]].map(([x, y, sc]) => (
        <Chair key={`${x}-${y}`} x={x} y={y} color="#a8dcb0" s={sc} />
      ))}
    </g>
  ),

  // The secondary library: lettered bookcases, long plywood tables, yellow chairs,
  // glass doors to the balcony, and beanbags + lanterns from the primary library.
  library: (
    <g>
      <Bookcase x={20} w={230} letters={['E', 'F', 'G', 'H', '']} />
      <Bookcase x={262} w={230} letters={['I', 'J', 'K', '', '']} />
      {/* one red book pulled out further than the rest */}
      <rect x="394" y="282" width="34" height="68" fill="#00000022" />
      <rect x="388" y="280" width="34" height="70" fill="#a8241a" stroke="#6e1610" strokeWidth="3" />
      <path d="M394 296 H416 M394 334 H416" stroke="#ffc61a" strokeWidth="3" />
      <Bookcase x={1110} w={230} letters={['', 'B', 'C', 'D', '']} />
      <Bookcase x={1352} w={230} />
      <rect x="560" y="200" width="480" height="420" fill="url(#outside)" stroke="#3a3f47" strokeWidth="8" />
      <ellipse cx="700" cy="560" rx="150" ry="110" fill="#8fbf5e" />
      <ellipse cx="930" cy="580" rx="140" ry="90" fill="#c99ad8" opacity=".8" />
      {[680, 800, 920].map((x) => (
        <path key={x} d={`M${x} 200V620`} stroke="#3a3f47" strokeWidth="6" />
      ))}
      <path d="M560 520 H1040 M560 560 H1040" stroke="#3a3f47" strokeWidth="4" />
      {/* green paper lanterns */}
      {[600, 660, 720, 780, 840].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 70 V${110 + (i % 2) * 14}`} stroke="#9aa0a8" strokeWidth="2" />
          <circle cx={x} cy={140 + (i % 2) * 14} r="28" fill={i === 4 ? '#e3443a' : '#7cc34a'} />
        </g>
      ))}
      <Floor />
      <PlyTable x={60} y={730} w={470} />
      <PlyTable x={1080} y={730} w={470} />
      {[150, 300, 450, 1170, 1320, 1470].map((x) => (
        <Chair key={x} x={x} y={838} color="#ffc61a" s={0.95} />
      ))}
      {/* beanbags */}
      <path d="M560 900 Q540 790 640 780 Q740 770 730 900 Z" fill="#1f8a95" />
      <path d="M600 800 Q650 760 720 800 Q680 830 600 800 Z" fill="#ffc61a" />
      <path d="M880 900 Q860 800 960 790 Q1060 790 1040 900 Z" fill="#d92b2b" />
      <path d="M930 800 Q990 770 1040 820 L1030 860 Z" fill="#2f63c9" />
    </g>
  ),

  // The chemistry lab: plywood benches with glass tops and sinks, lab coats on
  // hooks, the learner-profile poster, a planet mobile, geometric mirrors,
  // a window onto the willows, and the DANGER door.
  science: (
    <g>
      <Window x={600} y={190} w={400} h={250} />
      <AirCon x={300} y={150} />
      <rect x="40" y="170" width="200" height="140" fill="#0c1240" />
      <circle cx="140" cy="240" r="40" fill="#ffb347" opacity=".9" />
      <rect x="40" y="330" width="200" height="140" fill="#2f63c9" />
      <ellipse cx="140" cy="400" rx="60" ry="30" fill="#bcd2ff" />
      {/* geometric mirrors */}
      {[
        'M1150 330 L1190 260 L1230 330 Z',
        'M1250 330 a34 34 0 1 0 1 0 Z',
        'M1170 350 h60 v60 h-60 Z',
        'M1260 360 l30 -18 l30 18 v36 l-30 18 l-30 -18 Z',
      ].map((d, i) => (
        <path key={i} d={d} fill="#dfe9f2" stroke={['#c8402e', '#2f63c9', '#ffc61a', '#3f8f3a'][i]} strokeWidth="6" />
      ))}
      {/* lab coats hanging on a plywood hook rail */}
      <rect x="270" y="372" width="300" height="14" fill={PLY_DARK} />
      {[290, 340, 390, 440, 490, 540].map((x, k) => (
        <g key={x}>
          <path d={`M${x} 386 l-22 26 v${120 + (k % 2) * 14} h44 v${-120 - (k % 2) * 14} z`} fill={k % 3 === 1 ? '#e4ebf3' : '#f4f7fb'} stroke="#c6cfda" strokeWidth="3" />
          <path d={`M${x} 390 V${500 + (k % 2) * 14}`} stroke="#c6cfda" strokeWidth="2" />
        </g>
      ))}
      {/* green IB learner-profile poster */}
      <rect x="1026" y="290" width="104" height="170" fill="#1f7a3a" stroke="#14532a" strokeWidth="3" />
      {[['#2f63c9', 330], ['#ffc61a', 375], ['#c8402e', 420]].map(([c, y]) => (
        <circle key={y as number} cx="1078" cy={y as number} r="18" fill={c as string} />
      ))}
      {/* wall clock */}
      <circle cx="840" cy="130" r="30" fill="#fff" stroke="#1f3f8f" strokeWidth="6" />
      <path d="M840 130 V110 M840 130 L854 138" stroke="#1e1e1e" strokeWidth="4" strokeLinecap="round" />
      {/* door with DANGER sign */}
      <rect x="1400" y="250" width="150" height="400" fill="#fff" stroke="#d0d3d8" strokeWidth="6" />
      <rect x="1420" y="290" width="110" height="200" fill="#dbe3ea" />
      <rect x="1430" y="320" width="90" height="50" fill="#fff" stroke="#c8402e" strokeWidth="3" />
      <rect x="1430" y="320" width="90" height="16" fill="#c8402e" />
      {/* planet mobile */}
      <path d="M1100 70 V110 M980 110 H1260" stroke="#9aa0a8" strokeWidth="3" />
      {[
        [990, 170, 20, '#2b3a6a'],
        [1060, 210, 44, '#a0522d'],
        [1150, 160, 28, '#c9b38a'],
        [1240, 200, 30, '#6d7fa3'],
      ].map(([x, y, r, c]) => (
        <g key={x as number}>
          <path d={`M${x} 110 V${(y as number) - (r as number)}`} stroke="#9aa0a8" strokeWidth="2" />
          <circle cx={x as number} cy={y as number} r={r as number} fill={c as string} />
        </g>
      ))}
      <Floor />
      {/* lab bench: plywood with glass top and steel sinks */}
      <rect x="0" y="700" width="1600" height="200" fill={PLY} />
      <path d="M0 700 H1600" stroke="#bfe3ee" strokeWidth="10" opacity=".9" />
      {[160, 1240].map((x) => (
        <g key={x}>
          <rect x={x} y="712" width="200" height="60" rx="8" fill="#c9ced6" stroke="#8d939b" strokeWidth="4" />
          <path d={`M${x + 170} 712 V640 Q${x + 170} 620 ${x + 140} 620 H${x + 120}`} stroke="#c9ced6" strokeWidth="10" fill="none" />
        </g>
      ))}
      {[200, 600, 1000, 1400].map((x) => (
        <path key={x} d={`M${x} 720 V900`} stroke={PLY_DARK} strokeWidth="4" />
      ))}
    </g>
  ),

  // The ICT room: whiteboard, computers with headphones, colourful browser badges
  // on the wall, round plywood tables and green chairs.
  computer: (
    <g>
      <rect x="40" y="200" width="420" height="250" fill="#fdfefe" stroke="#b9bec6" strokeWidth="8" />
      <Window x={520} y={200} w={220} h={220} />
      <AirCon x={820} y={150} />
      {[
        ['#1e88e5', 'e'],
        ['#e53935', 'O'],
        ['#00897b', 'e'],
        ['#fb8c00', 'f'],
      ].map(([c, t], i) => (
        <g key={i}>
          <circle cx={1050 + i * 140} cy="240" r="46" fill="none" stroke={c} strokeWidth="18" />
          <text x={1050 + i * 140} y="258" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="50" fill={c}>{t}</text>
        </g>
      ))}
      {[1060, 1220, 1380].map((x, i) => (
        <rect key={x} x={x} y="330" width="110" height="80" fill={['#fff', '#ffe08a', '#c7f0d3'][i]} stroke="#d0d3d8" strokeWidth="2" />
      ))}
      <Floor />
      {/* row of computers along the wall */}
      <rect x="900" y="540" width="700" height="20" fill={PLY} stroke={PLY_EDGE} strokeWidth="3" />
      {[940, 1100, 1260, 1420].map((x) => (
        <g key={x}>
          <rect x={x} y="450" width="120" height="80" rx="4" fill="#1e2228" />
          <rect x={x + 50} y="530" width="20" height="12" fill="#1e2228" />
          <path d={`M${x + 100} 470 a18 18 0 1 1 30 0`} stroke="#2a2e35" strokeWidth="6" fill="none" />
        </g>
      ))}
      <PlyTable x={250} y={760} w={420} round />
      <PlyTable x={1350} y={790} w={420} round />
      {[90, 410, 1190, 1510].map((x) => (
        <Chair key={x} x={x} y={846} color="#7cc34a" />
      ))}
    </g>
  ),

  // The cafeteria: world flags, the "seed of kindness" board, plywood shoe
  // cubbies and planters, plywood tables and lime-green chairs.
  cafeteria: (
    <g>
      {/* world flags along the wall (Kyrgyzstan first) */}
      <path d="M0 110 Q800 150 1600 110" stroke="#9aa0a8" strokeWidth="3" fill="none" />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 20 + i * 100
        const y = 112 + Math.sin((i / 15) * Math.PI) * 30
        return <Flag key={i} x={x} y={y} i={i} />
      })}
      <rect x="60" y="260" width="400" height="230" rx="6" fill="#1f6fa8" />
      <text x="260" y="340" textAnchor="middle" fontFamily="Patrick Hand, cursive" fontSize="46" fill="#fff">the seed of kindness</text>
      <text x="260" y="400" textAnchor="middle" fontFamily="Patrick Hand, cursive" fontSize="34" fill="#ffe08a">grows through what we do</text>
      {[110, 200, 320, 410].map((x, i) => (
        <circle key={x} cx={x} cy={450} r="14" fill={['#ffc61a', '#ef7d2a', '#e3443a', '#7cc34a'][i]} />
      ))}
      <rect x="1150" y="230" width="380" height="220" fill="#bfe3ff" stroke="#3a3f47" strokeWidth="6" />
      <path d="M1180 300 q40 -30 80 0 t60 30 q30 40 -20 60 t-80 -10 z M1340 270 q60 -20 120 20 q20 60 -40 80 q-50 10 -80 -40 z M1400 390 q30 10 40 40 q-30 10 -40 -40 z" fill="#8fc46a" />
      <circle cx="900" cy="330" r="90" fill="#2f63c9" />
      <path d="M840 300 q30 -40 70 -20 q20 40 -20 60 q-40 10 -50 -40 z M920 350 q40 -10 50 30 q-30 30 -50 -30 z" fill="#7cc34a" />
      <circle cx="900" cy="330" r="90" fill="none" stroke="#ffc61a" strokeWidth="8" />
      {/* serving counter with two TVs above it */}
      {[520, 650].map((x) => (
        <rect key={x} x={x} y="340" width="110" height="66" rx="4" fill="#1e2228" stroke="#3a3f47" strokeWidth="4" />
      ))}
      <rect x="500" y="500" width="300" height="70" fill={PLY} stroke={PLY_EDGE} strokeWidth="4" />
      <rect x="500" y="490" width="300" height="12" fill="#3a3f47" />
      {/* plywood pillar */}
      <rect x="1060" y="70" width="60" height="590" fill={PLY} stroke={PLY_EDGE} strokeWidth="4" />
      <rect x="1050" y="70" width="80" height="26" fill="#fbfbfc" />
      {/* glass doors out to the yard */}
      <rect x="1140" y="470" width="460" height="190" fill="#3a3f47" />
      {[1150, 1240, 1330, 1420, 1510].map((x) => (
        <rect key={x} x={x} y="480" width="80" height="180" fill="#bfe3ff" opacity=".85" />
      ))}
      <path d="M1376 540 v60 M1384 540 v60" stroke="#1e2228" strokeWidth="5" strokeLinecap="round" />
      <Floor />
      {/* plywood shoe cubbies */}
      <rect x="0" y="600" width="520" height="110" fill={PLY} stroke={PLY_EDGE} strokeWidth="4" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={14 + i * 100} y="616" width="88" height="80" fill="#d2b583" />
      ))}
      {/* plywood planters with plants */}
      <rect x="980" y="620" width="360" height="110" fill={PLY} stroke={PLY_EDGE} strokeWidth="4" />
      <Plant x={1060} y={630} />
      <Plant x={1240} y={630} s={1.2} />
      <PlyTable x={20} y={770} w={420} />
      <PlyTable x={1180} y={780} w={420} />
      {[110, 300, 1270, 1470].map((x) => (
        <Chair key={x} x={x} y={880} color="#a6e04a" />
      ))}
    </g>
  ),
}

function Flag({ x, y, i }: { x: number; y: number; i: number }) {
  const w = 80
  const h = 54
  const kinds: ReactNode[] = [
    // Kyrgyzstan: red with a yellow sun
    <g key="kg">
      <rect width={w} height={h} fill="#e8112d" />
      <circle cx={w / 2} cy={h / 2} r="14" fill="#ffef00" />
      <circle cx={w / 2} cy={h / 2} r="7" fill="#e8112d" />
    </g>,
    <g key="a"><rect width={w} height={h} fill="#fff" /><rect width={w / 3} height={h} fill="#0055a4" /><rect x={(2 * w) / 3} width={w / 3} height={h} fill="#ef4135" /></g>,
    <g key="b"><rect width={w} height={h} fill="#d52b1e" /><path d={`M${w / 2} 14 V${h - 14} M${w / 2 - 14} ${h / 2} H${w / 2 + 14}`} stroke="#fff" strokeWidth="8" /></g>,
    <g key="c"><rect width={w} height={h / 3} fill="#000" /><rect y={h / 3} width={w} height={h / 3} fill="#dd0000" /><rect y={(2 * h) / 3} width={w} height={h / 3} fill="#ffce00" /></g>,
    <g key="d"><rect width={w} height={h} fill="#fff" /><path d={`M28 0 V${h} M0 ${h / 2} H${w}`} stroke="#003580" strokeWidth="12" /></g>,
    <g key="e"><rect width={w} height={h} fill="#fff" /><circle cx={w / 2} cy={h / 2} r="14" fill="#bc002d" /></g>,
    <g key="f"><rect width={w} height={h} fill="#00a1de" /><circle cx={w / 2} cy={h / 2} r="12" fill="#ffd700" /></g>,
    <g key="g"><rect width={w / 3} height={h} fill="#009246" /><rect x={w / 3} width={w / 3} height={h} fill="#fff" /><rect x={(2 * w) / 3} width={w / 3} height={h} fill="#ce2b37" /></g>,
  ]
  return (
    <g transform={`translate(${x} ${y}) rotate(${(i % 3) - 1})`}>
      {kinds[i % kinds.length]}
      <rect width={w} height={h} fill="none" stroke="rgb(0 0 0 / .12)" strokeWidth="2" />
    </g>
  )
}
