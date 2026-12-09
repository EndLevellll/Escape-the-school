/* The static artwork of the school cutaway: three floors, two stairwells,
   lockers, windows, notice boards and ceiling lamps.
   Everything is positioned in % of the map box (see game/map.ts). */
import { FLOOR_TOP, FLOOR_Y, STAIRS } from '../../game/map'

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
        <div key={y} className="absolute h-[1.4%] bg-[#151a30] shadow-[0_3px_0_rgb(0_0_0/0.35)]" style={{ top: `${y - 0.7}%`, left: `${STAIR_W}%`, right: `${STAIR_W}%` }} />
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
      {/* wall + wainscot + floor */}
      <div className="tex-wall absolute inset-0" />
      <div className="tex-wainscot absolute inset-x-0" style={{ top: '62%', bottom: `${gap}%` }} />
      <div className="absolute inset-x-0 h-[2px] bg-[#7d8bb8]/40" style={{ top: '62%' }} />
      <div className="tex-floor absolute inset-x-0 bottom-0" style={{ height: `${gap + 0.5}%` }} />

      {/* ceiling lamps with light pools */}
      {[22, 50, 78].map((x, i) => (
        <div key={x} className="absolute top-0 h-full -translate-x-1/2" style={{ left: `${x}%`, width: '22%' }}>
          <div className={`mx-auto h-[3%] w-[30%] rounded-b-md bg-[#fff1c9] shadow-[0_0_14px_#ffd98a] ${floor === 2 && i === 1 ? 'flicker' : ''}`} />
          <div
            className={`mx-auto h-[97%] w-full ${floor === 2 && i === 1 ? 'flicker' : ''}`}
            style={{ background: 'linear-gradient(to bottom, rgb(255 217 138 / 0.16), rgb(255 217 138 / 0.03))', clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0 100%)' }}
          />
        </div>
      ))}

      {floor === 1 && (
        <>
          <Lockers x={37} width={26} />
          <Window x={17.5} />
          <Sign x={50} text="No running in the halls" />
        </>
      )}
      {floor === 2 && (
        <>
          <NoticeBoard x={50} />
          <Window x={17.5} />
          <Lockers x={80.5} width={5} />
          <Lockers x={38} width={5} />
        </>
      )}
      {floor === 3 && (
        <>
          <Window x={42} />
          <Window x={58} />
          <PeriodicPoster x={17.5} />
          <Clock x={83} />
        </>
      )}

      <span className="absolute left-[14%] top-[7%] rounded bg-black/40 px-1.5 py-0.5 font-display text-[clamp(7px,0.8vw,12px)] text-white/70">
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
      <div className="absolute inset-0 bg-[#1b2242]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgb(0 0 0 / .12) 0 2px, transparent 2px 22px)' }} />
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
              <line x1={fl.from.x} y1={fl.from.y - 9} x2={fl.to.x} y2={fl.to.y - 9} stroke="#c3cae6" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1={fl.from.x} y1={fl.from.y - 9} x2={fl.from.x} y2={fl.from.y} stroke="#c3cae6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <line x1={fl.to.x} y1={fl.to.y - 9} x2={fl.to.x} y2={fl.to.y} stroke="#c3cae6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </g>
          )
        })}
        {/* landings */}
        {[FLOOR_Y[1], FLOOR_Y[2], FLOOR_Y[3]].map((y) => (
          <rect key={y} x={side === 'left' ? 0 : 87} y={y} width="13" height="3.2" fill="#5a4334" />
        ))}
      </svg>
      <span className="absolute left-1/2 top-[2%] -translate-x-1/2 rounded bg-amber px-1.5 py-0.5 font-display text-[clamp(7px,0.85vw,12px)] text-paper-ink shadow">
        Stairs
      </span>
    </div>
  )
}

function Lockers({ x, width }: { x: number; width: number }) {
  const n = Math.max(2, Math.round(width / 2.2))
  return (
    <div className="absolute flex" style={{ left: `${x}%`, width: `${width}%`, top: '30%', bottom: '9.6%' }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="relative flex-1 border border-[#18484c]" style={{ background: i % 2 ? '#2f7a7f' : '#3A8F94' }}>
          <div className="absolute inset-x-[20%] top-[8%] h-[14%] bg-[repeating-linear-gradient(0deg,#1d5559_0_2px,transparent_2px_5px)]" />
          <div className="absolute right-[18%] top-[50%] h-[8%] w-[14%] rounded-sm bg-[#cfe6e8]" />
        </div>
      ))}
    </div>
  )
}

function Window({ x }: { x: number }) {
  return (
    <div className="absolute -translate-x-1/2 overflow-hidden rounded-t-[40%] border-[3px] border-[#d8dff5]/70" style={{ left: `${x}%`, top: '14%', width: '7%', height: '40%', background: 'linear-gradient(#0b0f2a, #24305e)' }}>
      <div className="absolute right-[18%] top-[16%] aspect-square w-[34%] rounded-full bg-[#fff6d8] shadow-[0_0_16px_#fff6d8]" />
      <div className="absolute left-[20%] top-[55%] h-[3%] w-[3%] rounded-full bg-white" />
      <div className="absolute left-[60%] top-[70%] h-[3%] w-[3%] rounded-full bg-white/70" />
      <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#d8dff5]/70" />
      <div className="absolute inset-x-0 top-1/2 h-[3px] bg-[#d8dff5]/70" />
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
      <span className="absolute inset-x-0 -bottom-[22%] text-center font-hand text-[clamp(8px,1vw,15px)] text-white/80">Lunch time reflection: 12:30, Cafeteria</span>
    </div>
  )
}

function PeriodicPoster({ x }: { x: number }) {
  return (
    <div className="absolute grid -translate-x-1/2 grid-cols-6 gap-[3%] rounded-sm border-2 border-black/40 bg-[#e8eef8] p-[1.5%]" style={{ left: `${x}%`, top: '18%', width: '8%', height: '30%' }}>
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} style={{ background: ['#ffb59f', '#a9f0c0', '#bcd2ff', '#ffd98a'][i % 4] }} />
      ))}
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
