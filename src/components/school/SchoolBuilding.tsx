/* The static artwork of the school cutaway: three floors, two stairwells,
   lockers, windows, notice boards and ceiling lamps.
   Everything is positioned in % of the map box (see game/map.ts). */
import taigans from '../../assets/taigans.png'
import { BOX_X, BUSH_X, CURTAIN, FLOOR_TOP, FLOOR_Y, STAIRS } from '../../game/map'

const FLOORS = [3, 2, 1] as const
const STAIR_W = 13 // % width of each stairwell column

export function SchoolBuilding() {
  return (
    <div aria-hidden className="absolute inset-0">
      {FLOORS.map((f) => (
        <FloorBand key={f} floor={f} />
      ))}
      <Stairwell side="left" />
      <Stairwell side="right" />
      {/* concrete slabs between floors */}
      {[FLOOR_TOP[2], FLOOR_TOP[1]].map((y) => (
        <div key={y} className="absolute h-[1.4%] bg-[#8f939a] shadow-[0_3px_0_rgb(0_0_0/0.2)]" style={{ top: `${y - 0.7}%`, left: `${STAIR_W}%`, right: `${STAIR_W}%` }} />
      ))}
    </div>
  )
}

function FloorBand({ floor }: { floor: 1 | 2 | 3 }) {
  const top = FLOOR_TOP[floor]
  const feet = FLOOR_Y[floor]
  // height of the floor strip, as % of this band
  const gap = (top + 33.33 - feet) * 3
  return (
    <div className="absolute inset-x-0" style={{ top: `${top}%`, height: '33.34%' }}>
      {/* BIS corridors: white walls, grey speckled floor, plywood skirting */}
      <div className="absolute inset-0 bg-[#e8eaee]" />
      <div className="absolute inset-x-0 top-0 h-[5%] bg-[#f7f8f9]" />
      <div className="absolute inset-x-0 h-[1.6%] bg-[#c4a573]" style={{ bottom: `${gap}%` }} />
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: `${gap + 0.5}%`,
          backgroundColor: '#a7aab0',
          backgroundImage: 'radial-gradient(#8d9096 1px, transparent 1.4px), radial-gradient(#c4c6ca 1px, transparent 1.4px)',
          backgroundSize: '9px 9px, 13px 13px',
        }}
      />

      {/* square ceiling lights */}
      {[22, 50, 78].map((x, i) => (
        <div key={x} className="absolute top-0 h-full -translate-x-1/2" style={{ left: `${x}%`, width: '22%' }}>
          <div className={`mx-auto mt-[0.6%] h-[3%] w-[22%] rounded-sm border border-[#d0d3d8] bg-white shadow-[0_0_14px_#fff] ${floor === 2 && i === 1 ? 'flicker' : ''}`} />
          <div
            className={`mx-auto h-[96%] w-full ${floor === 2 && i === 1 ? 'flicker' : ''}`}
            style={{ background: 'linear-gradient(to bottom, rgb(255 255 240 / 0.35), rgb(255 255 240 / 0.04))', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)' }}
          />
        </div>
      ))}

      {/* plywood-clad pillars, like the real corridors */}
      {[30.5, 69.5].map((x) => (
        <div key={x} className="absolute top-[5%] w-[1.6%] -translate-x-1/2 border-x border-[#a98a5c] bg-[#e2c79a]" style={{ left: `${x}%`, bottom: `${gap}%` }}>
          <div className="h-[6%] w-[130%] -translate-x-[12%] bg-[#f7f8f9]" />
        </div>
      ))}

      {floor === 1 && (
        <>
          <FlagBunting from={33} to={67} />
          <ShoeCubbies x={CUBBIES.x} width={CUBBIES.width} />
          <Sign x={50} text="No running in the halls" />
          <Window x={17.5} />
          <LostAndFoundBox x={BOX_X} />
        </>
      )}
      {floor === 2 && (
        <>
          <NoticeBoard x={50} />
          <Window x={17.5} />
          <Lockers x={LOCKERS.x} width={LOCKERS.width} />
          <WaterCooler x={64} />
          <PottedPlant x={BUSH_X} />
        </>
      )}
      {floor === 3 && (
        <>
          <Window x={CURTAIN.windowX} />
          <Curtains />
          <Window x={58} />
          <ScienceMural x={17.5} />
          <Clock x={83} />
          <CleaningCupboard x={CUPBOARD.x} />
        </>
      )}

      <span className="absolute left-[14%] top-[7%] rounded bg-[#1f3f8f] px-1.5 py-0.5 font-display text-[clamp(7px,0.8vw,12px)] text-white">
        Floor {floor}
      </span>
    </div>
  )
}

function Stairwell({ side }: { side: 'left' | 'right' }) {
  const s = STAIRS[side]
  const flights = [
    { from: { x: s.inner, y: FLOOR_Y[1] }, to: { x: s.outer, y: FLOOR_Y[2] } },
    { from: { x: s.inner, y: FLOOR_Y[2] }, to: { x: s.outer, y: FLOOR_Y[3] } },
  ]
  const steps = 9
  return (
    <div className="absolute inset-y-0" style={{ [side]: 0, width: `${STAIR_W}%` }}>
      <div className="absolute inset-0 bg-[#dfe2e7]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgb(0 0 0 / .12) 0 2px, transparent 2px 22px)' }} />
      <div className={`absolute inset-y-0 w-[3px] bg-black/40 ${side === 'left' ? 'right-0' : 'left-0'}`} />
      {/* the flights are drawn across the whole map box so they line up with the route */}
      <svg
        className="absolute top-0 h-full"
        style={{ width: `${100 / STAIR_W * 100}%`, [side]: 0 }}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {flights.map((fl, i) => {
          const pts: string[] = [`${fl.from.x},${fl.from.y}`]
          const dx = (fl.to.x - fl.from.x) / steps
          const dy = (fl.to.y - fl.from.y) / steps
          for (let k = 0; k < steps; k++) {
            const x = fl.from.x + dx * k
            const y = fl.from.y + dy * (k + 1)
            pts.push(`${x},${y}`, `${x + dx},${y}`)
          }
          const under = `${fl.to.x},${fl.to.y + 2.2} ${fl.from.x},${fl.from.y + 2.2}`
          // BIS stairs: steps painted yellow and blue, one after the other
          const baseY = (x: number) => fl.from.y + 2.2 + ((x - fl.from.x) / (fl.to.x - fl.from.x)) * (fl.to.y - fl.from.y)
          const blocks = Array.from({ length: steps }, (_, k) => {
            const x0 = fl.from.x + dx * k
            const x1 = x0 + dx
            const top = fl.from.y + dy * (k + 1)
            return { pts: `${x0},${top} ${x1},${top} ${x1},${baseY(x1)} ${x0},${baseY(x0)}`, top, x0, x1 }
          })
          return (
            <g key={i}>
              <polygon points={`${pts.join(' ')} ${under}`} fill="#1f3f8f" stroke="#0d1530" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              {blocks.map((b, k) => (
                <g key={k}>
                  <polygon points={b.pts} fill={k % 2 ? '#2f63c9' : '#ffc61a'} />
                  <line x1={b.x0} y1={b.top} x2={b.x1} y2={b.top} stroke={k % 2 ? '#ffc61a' : '#2f63c9'} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </g>
              ))}
              <polyline points={pts.join(' ')} fill="none" stroke="#0d1530" strokeOpacity="0.9" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              {/* handrail */}
              <line x1={fl.from.x} y1={fl.from.y - 9} x2={fl.to.x} y2={fl.to.y - 9} stroke="#5f7a78" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1={fl.from.x} y1={fl.from.y - 9} x2={fl.from.x} y2={fl.from.y} stroke="#5f7a78" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <line x1={fl.to.x} y1={fl.to.y - 9} x2={fl.to.x} y2={fl.to.y} stroke="#5f7a78" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </g>
          )
        })}
        {/* landings */}
        {[FLOOR_Y[1], FLOOR_Y[2], FLOOR_Y[3]].map((y) => (
          <rect key={y} x={side === 'left' ? 0 : 87} y={y} width="13" height="3.2" fill="#8f939a" />
        ))}
      </svg>
      <span className="absolute left-1/2 top-[2%] -translate-x-1/2 rounded bg-amber px-1.5 py-0.5 font-display text-[clamp(7px,0.85vw,12px)] text-paper-ink shadow">
        Stairs
      </span>
    </div>
  )
}

/** Light plywood lockers, like the ones in the BIS corridors. */
/** Where the hiding places sit, in % of a floor band (shared with the hiding animation). */
export const CUPBOARD = { x: 50, width: 4.6 }
export const LOCKERS = { x: 80.5, width: 5 }
export const CUBBIES = { x: 37, width: 26 }

/** The face of the grey staff cupboard door (floor 3's hiding place). */
/** Size of the big potted plant, in % of the floor band (the hiding animation draws a copy at the same place). */
export const BUSH = { width: 7, top: 40 }

/** A big leafy plant in a terracotta pot: one of the hiding places on every floor. */
export function PottedPlant({ x, rustle = false }: { x: number; rustle?: boolean }) {
  const leaves: [number, number, number, string][] = [
    // cx, cy, r, colour (back to front)
    [14, 30, 13, '#2f7a3f'], [46, 30, 13, '#2f7a3f'], [30, 16, 14, '#3b8c4a'],
    [10, 46, 12, '#3b8c4a'], [50, 46, 12, '#3b8c4a'], [30, 34, 17, '#4aa35a'],
    [18, 52, 11, '#4aa35a'], [42, 52, 11, '#4aa35a'], [30, 50, 12, '#5cb86b'],
    [22, 22, 7, '#5cb86b'], [40, 24, 6, '#6cc77a'],
  ]
  return (
    <div className="absolute -translate-x-1/2" style={{ left: `${x}%`, width: `${BUSH.width}%`, top: `${BUSH.top}%`, bottom: '9.6%' }}>
      <svg viewBox="0 0 60 80" preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden>
        <g className={rustle ? 'bush-rustle' : undefined} style={{ transformOrigin: '30px 62px' }}>
          {leaves.map(([cx, cy, r, c], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={c} />
          ))}
          {/* a few leaf shapes sticking out */}
          <path d="M4 40 Q-4 30 2 22 Q8 30 4 40Z M56 40 Q64 30 58 22 Q52 30 56 40Z M30 2 Q24 -6 30 -10 Q36 -6 30 2Z" fill="#3b8c4a" />
        </g>
        {/* pot */}
        <path d="M12 60 H48 L44 80 H16 Z" fill="#c8693a" />
        <rect x="10" y="57" width="40" height="6" rx="1.5" fill="#a9532b" />
        <path d="M16 68 H44" stroke="#a9532b" strokeWidth="1.2" />
      </svg>
    </div>
  )
}

/** Size of the lost-and-found box, in % of the floor band. */
export const BOX = { width: 6.5, top: 62 }

/** A big cardboard box of lost property: floor 1's hiding place by the stairs. */
export function LostAndFoundBox({ x }: { x: number }) {
  return (
    <div className="absolute -translate-x-1/2" style={{ left: `${x}%`, width: `${BOX.width}%`, top: `${BOX.top}%`, bottom: '9.6%' }}>
      <svg viewBox="0 0 60 46" preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden>
        {/* open flaps */}
        <path d="M2 8 L-4 0 L24 2 L28 8Z" fill="#b88446" />
        <path d="M58 8 L64 0 L36 2 L32 8Z" fill="#a9763b" />
        {/* box */}
        <rect x="2" y="8" width="56" height="38" fill="#c99a5b" />
        <rect x="2" y="8" width="56" height="4" fill="#a9763b" />
        {/* handle hole */}
        <rect x="21" y="15" width="18" height="6" rx="3" fill="#3a2614" />
        {/* label */}
        <rect x="10" y="26" width="40" height="12" fill="#f5efe1" />
        <text x="30" y="34.5" textAnchor="middle" fontFamily="Bungee" fontSize="6.4" fill="#3f2510">LOST &amp; FOUND</text>
        {/* a sleeve hanging out */}
        <path d="M50 10 q6 8 2 18" stroke="#2f6fd6" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  )
}

/** One curtain: deep red with folds, ending just above the floor (so shoes behind it still show). */
export function CurtainPanel({ left, width }: { left: number; width: number }) {
  return (
    <div
      className="absolute rounded-b-sm shadow-[2px_0_4px_rgb(0_0_0/0.25)]"
      style={{
        left: `${left}%`,
        width: `${width}%`,
        top: '12%',
        bottom: '14%',
        background: 'repeating-linear-gradient(90deg, #8e1f2b 0 9%, #b52d3b 9% 22%, #9c2430 22% 30%)',
      }}
    />
  )
}

/** Floor 3's long window curtains, half open: you can hide behind the left one. */
function Curtains() {
  return (
    <>
      <div className="absolute h-[1.6%] rounded-full bg-[#6b4a35]" style={{ left: `${CURTAIN.left - 0.6}%`, width: `${CURTAIN.rightLeft + CURTAIN.rightWidth - CURTAIN.left + 1.2}%`, top: '11%' }} />
      <CurtainPanel left={CURTAIN.left} width={CURTAIN.width} />
      <CurtainPanel left={CURTAIN.rightLeft} width={CURTAIN.rightWidth} />
    </>
  )
}

export function CupboardDoorFace() {
  return (
    <div className="absolute inset-0 border-2 border-[#6b7079] bg-[#9aa0a8]">
      <div className="absolute inset-x-[18%] top-[12%] rounded-sm bg-white py-[2px] text-center font-display text-[clamp(5px,0.55vw,9px)] text-[#3a3f47]">STAFF</div>
      <div className="absolute inset-x-[22%] top-[31%] h-[3%] rounded-full bg-[#3a3f47]" />
      <div className="absolute right-[12%] top-1/2 h-[10%] w-[10%] rounded-full bg-[#3a3f47]" />
      <div className="absolute inset-x-[18%] bottom-[8%] h-[14%] bg-[repeating-linear-gradient(0deg,#6b7079_0_2px,transparent_2px_5px)]" />
    </div>
  )
}

function CleaningCupboard({ x }: { x: number }) {
  return (
    <div className="absolute -translate-x-1/2" style={{ left: `${x}%`, width: `${CUPBOARD.width}%`, top: '30%', bottom: '9.6%' }}>
      <CupboardDoorFace />
    </div>
  )
}

/** The face of one locker door, with air vents at the top. */
export function LockerDoorFace({ shade }: { shade: string }) {
  return (
    <div className="absolute inset-0 border border-[#a98a5c]" style={{ background: shade }}>
      <div className="absolute inset-x-[22%] top-[5%] h-[7%] bg-[repeating-linear-gradient(0deg,#a98a5c_0_1px,transparent_1px_4px)]" />
      <div className="absolute inset-x-0 top-1/2 h-px bg-[#a98a5c]" />
      <div className="absolute right-[16%] top-[24%] h-[6%] w-[12%] rounded-sm bg-[#8d939b]" />
      <div className="absolute right-[16%] top-[74%] h-[6%] w-[12%] rounded-sm bg-[#8d939b]" />
    </div>
  )
}

function Lockers({ x, width }: { x: number; width: number }) {
  const n = Math.max(2, Math.round(width / 2.2))
  return (
    <div className="absolute flex" style={{ left: `${x}%`, width: `${width}%`, top: '30%', bottom: '9.6%' }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="relative flex-1">
          <LockerDoorFace shade={i % 2 ? '#dcc08f' : '#e2c79a'} />
        </div>
      ))}
    </div>
  )
}

/** Plywood shoe cubbies along the cafeteria corridor. */
export function ShoeCubbies({ x, width }: { x: number; width: number }) {
  return (
    <div className="absolute grid grid-cols-8 gap-[2px] border-2 border-[#a98a5c] bg-[#e2c79a] p-[2px]" style={{ left: `${x}%`, width: `${width}%`, top: '62%', bottom: '9.6%' }}>
      {Array.from({ length: 16 }, (_, i) => (
        <div key={i} className="relative bg-[#cdb07e]">
          {i % 3 === 0 && <div className="absolute inset-x-[20%] bottom-[10%] h-[30%] rounded-sm" style={{ background: ['#2f63c9', '#c8402e', '#3a3f47'][i % 3 === 0 ? (i / 3) % 3 : 0] }} />}
        </div>
      ))}
    </div>
  )
}

/** Brown-framed window with the willow trees outside, at dusk. */
function Window({ x }: { x: number }) {
  return (
    <div className="absolute -translate-x-1/2 overflow-hidden border-[3px] border-[#7a4a2e]" style={{ left: `${x}%`, top: '16%', width: '7%', height: '36%', background: 'linear-gradient(#f0a27a, #ffd98a)' }}>
      <div className="absolute -bottom-[30%] -left-[10%] h-[80%] w-[70%] rounded-full bg-[#5e8f45]" />
      <div className="absolute -bottom-[30%] right-[-20%] h-[70%] w-[60%] rounded-full bg-[#4f7d3a]" />
      <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#7a4a2e]" />
      <div className="absolute inset-x-[-10%] -bottom-[2px] h-[6%] bg-white" />
    </div>
  )
}

/** The science mural from the corridor outside the chemistry and biology rooms. */
function ScienceMural({ x }: { x: number }) {
  return (
    <svg className="absolute -translate-x-1/2" style={{ left: `${x}%`, top: '12%', width: '12%', height: '46%' }} viewBox="0 0 120 100" aria-hidden>
      <text x="4" y="22" fontFamily="Patrick Hand, cursive" fontSize="18" fill="#3a3f47">H₂SO₄</text>
      <path d="M62 6 h10 v14 l10 18 h-30 l10 -18 z" fill="#2f63c9" opacity=".85" />
      <path d="M20 60 l34 -10 l-6 8 l14 4 z" fill="#2f63c9" />
      <circle cx="96" cy="30" r="13" fill="#7cc34a" />
      <rect x="94" y="40" width="4" height="22" fill="#7a4a2e" />
      <path d="M78 72 l8 -12 l8 12 z" fill="#3a3f47" opacity=".7" />
      <circle cx="104" cy="74" r="8" fill="#2f63c9" />
      <path d="M100 72 q4 -4 8 0" stroke="#7cc34a" strokeWidth="3" fill="none" />
      <text x="6" y="90" fontFamily="Patrick Hand, cursive" fontSize="12" fill="#3a3f47">Cu[NH₃]₄</text>
    </svg>
  )
}

/** World flags hung along the cafeteria corridor. */
function FlagBunting({ from, to }: { from: number; to: number }) {
  const colors = [
    ['#e8112d', '#ffef00'],
    ['#0055a4', '#ef4135'],
    ['#d52b1e', '#fff'],
    ['#000', '#ffce00'],
    ['#003580', '#fff'],
    ['#009246', '#ce2b37'],
    ['#00a1de', '#ffd700'],
  ]
  const n = 14
  return (
    <div className="absolute flex justify-between" style={{ left: `${from}%`, right: `${100 - to}%`, top: '7%', height: '9%' }}>
      {Array.from({ length: n }, (_, i) => {
        const [a, b] = colors[i % colors.length]
        return <div key={i} className="h-full w-[5.5%] border border-black/10" style={{ background: `linear-gradient(90deg, ${a} 0 50%, ${b} 50%)` }} />
      })}
    </div>
  )
}

/** Go Taigans! The school team's poster on floor 2, between the Library and the notice board.
    The map draws it above the night darkness; its own little lamp keeps it lit. */
export function TaigansPoster() {
  return (
    <div className="pointer-events-none absolute z-[11] -translate-x-1/2" style={{ left: '36.7%', top: `${FLOOR_TOP[2] + 7}%`, width: '6.2%' }}>
      <div aria-hidden className="absolute -inset-[35%] rounded-full" style={{ background: 'radial-gradient(closest-side, rgb(255 225 150 / 0.4), transparent)' }} />
      <div aria-hidden className="relative mx-auto h-[3px] w-[45%] rounded-full bg-[#ffe9a8]" />
      <div className="relative mt-[4%] border border-[#d0d3d8] bg-white p-[3%] shadow">
        <img src={taigans} alt="Taigans, the school team" className="block w-full" draggable={false} />
      </div>
    </div>
  )
}

/** Water cooler and plant pots by the stairs. */
function WaterCooler({ x }: { x: number }) {
  return (
    <div className="absolute flex items-end gap-[8%]" style={{ left: `${x}%`, width: '5%', top: '30%', bottom: '9.6%' }}>
      <div className="relative h-full w-[45%] rounded-sm bg-white shadow">
        <div className="absolute -top-[30%] left-[10%] h-[34%] w-[80%] rounded-t-full bg-[#9fd3f5]/90" />
      </div>
      <div className="relative h-[45%] w-[45%] rounded-b-md bg-[#2b2f36]">
        <div className="absolute -top-[90%] left-[-20%] h-[100%] w-[140%] rounded-full bg-[#3f8f3a]" />
      </div>
    </div>
  )
}

function NoticeBoard({ x }: { x: number }) {
  const notes = ['#ffd98a', '#a9f0c0', '#ffb59f', '#bcd2ff', '#fff']
  return (
    <div className="absolute -translate-x-1/2 rounded-sm border-[3px] border-[#6b4a35] bg-[#b88a5a] p-[0.6%]" style={{ left: `${x}%`, top: '16%', width: '20%', height: '40%' }}>
      {notes.map((c, i) => (
        <div
          key={i}
          className="absolute shadow"
          style={{ background: c, left: `${8 + i * 17}%`, top: `${12 + (i % 2) * 34}%`, width: '15%', height: '38%', transform: `rotate(${(i % 3) * 4 - 4}deg)` }}
        >
          <div className="mx-auto mt-[10%] h-[8%] w-[20%] rounded-full bg-alarm" />
        </div>
      ))}
      <span className="absolute inset-x-0 -bottom-[22%] text-center font-hand text-[clamp(8px,1vw,15px)] text-paper-ink">Lunch time reflection: 12:30, Cafeteria</span>
    </div>
  )
}

function Clock({ x }: { x: number }) {
  return (
    <div className="absolute aspect-square -translate-x-1/2 rounded-full border-[3px] border-[#d8dff5] bg-white" style={{ left: `${x}%`, top: '18%', width: '3.4%' }}>
      <div className="absolute left-1/2 top-[18%] h-[34%] w-[8%] -translate-x-1/2 rounded bg-paper-ink" />
      <div className="absolute left-1/2 top-1/2 h-[8%] w-[30%] rounded bg-alarm" />
    </div>
  )
}

function Sign({ x, text }: { x: number; text: string }) {
  return (
    <span className="absolute -translate-x-1/2 rounded-sm bg-paper px-2 py-0.5 font-hand text-[clamp(8px,1vw,15px)] text-paper-ink shadow" style={{ left: `${x}%`, top: '14%' }}>
      {text}
    </span>
  )
}
