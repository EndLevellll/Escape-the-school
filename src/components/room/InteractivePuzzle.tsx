/* Hands-on puzzles. Each one either helps the player work the answer out
   (cipher wheel, pocket mirror) or builds the answer as they play
   (bulbs, acrostic, lock dials) and drops it into the answer box. */
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Lightbulb, Sparkles } from 'lucide-react'
import type { Interactive } from '../../game/types'
import { sfx } from '../../game/audio'
import { springs } from '../../game/motion'

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

interface Props {
  puzzle: Interactive
  /** Text of the question (used by the pocket mirror). */
  questionText: string
  /** Put a value in the answer box. */
  onFill: (value: string) => void
}

export function InteractivePuzzle({ puzzle, questionText, onFill }: Props) {
  switch (puzzle.kind) {
    case 'cipherWheel':
      return <CipherWheel start={puzzle.startShift ?? 0} />
    case 'bulbToggle':
      return <BulbToggle values={puzzle.values} onFill={onFill} />
    case 'acrostic':
      return <Acrostic lines={puzzle.lines} onFill={onFill} />
    case 'lockDials':
      return <LockDials numbers={puzzle.numbers} symbols={puzzle.symbols} />
    case 'pocketMirror':
      return <PocketMirror text={questionText} />
    case 'hexDials':
      return <HexDials />
  }
}

/* ---------- Caesar cipher wheel ----------
   Outer ring = the normal letter, inner ring = its code. Turning the inner ring
   by N lines every letter up with the one N places later. The marker at the top
   shows how A lines up, and the strip under the wheel spells out every pair,
   so you can read off any letter. */
function CipherWheel({ start }: { start: number }) {
  const [shift, setShift] = useState(start)
  const step = 360 / 26
  const turn = (d: number) => {
    sfx.key()
    setShift((s) => s + d)
  }
  const norm = ((shift % 26) + 26) % 26
  const code = (i: number) => ABC[(i + norm) % 26]
  return (
    <div className="mt-5">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-center">
        <svg viewBox="-110 -122 220 232" className="h-56 w-52 shrink-0" role="img" aria-label={`Cipher wheel. Shift ${norm}: A becomes ${ABC[norm]}`}>
          <circle r="106" fill="#d9c08a" stroke="#6b4a24" strokeWidth="4" />
          {/* the reading window at the top: outer letter above, its code below */}
          <rect x="-13" y="-110" width="26" height="58" rx="6" fill="#fff3c4" stroke="#a8341a" strokeWidth="3" />
          {ABC.split('').map((c, i) => {
            const a = ((i * step - 90) * Math.PI) / 180
            return (
              <text key={c} x={Math.cos(a) * 92} y={Math.sin(a) * 92} textAnchor="middle" dominantBaseline="central" fontFamily="Bungee" fontSize="13" fill="#3f2510">
                {c}
              </text>
            )
          })}
          {/* the inner ring turns: CSS transform so it animates smoothly (rotation is around the wheel's centre, 0 0) */}
          <g style={{ transform: `rotate(${-shift * step}deg)`, transition: 'transform 0.45s cubic-bezier(.3,1.4,.5,1)' }}>
            <circle r="78" fill="#3f2510" />
            {ABC.split('').map((c, i) => {
              const a = ((i * step - 90) * Math.PI) / 180
              const top = i === norm
              return (
                <text
                  key={c}
                  x={Math.cos(a) * 64}
                  y={Math.sin(a) * 64}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="Bungee"
                  fontSize={top ? 15 : 12}
                  fill={top ? '#ffffff' : '#ffc857'}
                  transform={`rotate(${i * step} ${Math.cos(a) * 64} ${Math.sin(a) * 64})`}
                >
                  {c}
                </text>
              )
            })}
          </g>
          <circle r="40" fill="#d9c08a" stroke="#6b4a24" strokeWidth="3" />
          <text textAnchor="middle" y="-6" fontFamily="Bungee" fontSize="11" fill="#3f2510">SHIFT</text>
          <text textAnchor="middle" y="14" fontFamily="Bungee" fontSize="20" fill="#a8341a">{norm > 13 ? `-${26 - norm}` : `+${norm}`}</text>
          <path d="M0 -110 L-7 -121 L7 -121 Z" fill="#a8341a" />
        </svg>
        <div className="flex max-w-xs flex-col items-center gap-2 text-center sm:items-start sm:text-left">
          <p className="font-hand text-xl leading-snug">
            Turn the dark inner ring. The <b>outer</b> letter is the normal one; the <b>inner</b> letter under it is its code.
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn-game ghost !min-h-[44px] !px-3 text-sm" onClick={() => turn(-1)} aria-label="Turn the wheel one letter back">
              <ChevronLeft size={18} aria-hidden /> Back
            </button>
            <button type="button" className="btn-game ghost !min-h-[44px] !px-3 text-sm" onClick={() => turn(1)} aria-label="Turn the wheel one letter forward">
              Forward <ChevronRight size={18} aria-hidden />
            </button>
          </div>
          <p className="text-sm font-bold" aria-live="polite">
            Now A → {code(0)}, B → {code(1)}, C → {code(2)}…
          </p>
        </div>
      </div>
      {/* the same thing as a strip: every normal letter with its code underneath */}
      <div className="mx-auto mt-4 grid max-w-xl grid-cols-13 gap-px overflow-hidden rounded-md border-2 border-[#6b4a24] bg-[#6b4a24]" aria-hidden>
        {ABC.split('').map((c, i) => (
          <div key={c} className="flex flex-col items-center bg-[#d9c08a] py-0.5 font-display leading-none">
            <span className="text-[11px] text-[#3f2510] sm:text-xs">{c}</span>
            <span className="text-[9px] text-[#a8341a]">↓</span>
            <motion.span key={`${c}-${norm}`} className="text-sm text-[#3f2510] sm:text-base" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
              {code(i)}
            </motion.span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Binary bulbs you switch on and off ---------- */
function BulbToggle({ values, onFill }: { values: number[]; onFill: (v: string) => void }) {
  const [on, setOn] = useState(values.map(() => false))
  const total = values.reduce((sum, v, i) => sum + (on[i] ? v : 0), 0)
  const flip = (i: number) => {
    sfx.key()
    const next = on.map((b, j) => (j === i ? !b : b))
    setOn(next)
    onFill(next.map((b) => (b ? '1' : '0')).join(''))
  }
  return (
    <div className="mt-5">
      <div className="flex justify-center gap-1.5 sm:gap-4">
        {values.map((v, i) => (
          <div key={v} className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-pressed={on[i]}
              aria-label={`Bulb worth ${v}, ${on[i] ? 'on' : 'off'}`}
              onClick={() => flip(i)}
              className={`grid h-11 w-11 place-items-center rounded-full border-2 transition-[background-color,box-shadow,transform] duration-150 active:scale-90 sm:h-16 sm:w-16 ${
                on[i] ? 'border-amber bg-amber text-paper-ink shadow-[0_0_28px_#ffc857]' : 'border-white/25 bg-white/5 text-white/40 hover:border-white/50'
              }`}
            >
              <Lightbulb size={28} aria-hidden fill={on[i] ? 'currentColor' : 'none'} />
            </button>
            <span className="font-display text-lg">{on[i] ? 1 : 0}</span>
            <span className="tabular rounded bg-black/30 px-2 font-display text-sm">{v}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center font-bold" aria-live="polite">
        Click the bulbs. They add up to <span className="tabular font-display text-xl text-amber">{total}</span>
        {total === 25 ? ' — that’s the one!' : ''}
      </p>
    </div>
  )
}

/* ---------- Acrostic: tap the first letter of each line ---------- */
function Acrostic({ lines, onFill }: { lines: string[]; onFill: (v: string) => void }) {
  // Every word's first letter can be tapped, so the puzzle doesn't point at the answer.
  // Picked letters go into the answer in reading order.
  const words = lines.map((l) => l.split(' '))
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const tap = (key: string) => {
    sfx.key()
    const next = new Set(picked)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setPicked(next)
    const letters: string[] = []
    words.forEach((ws, li) => ws.forEach((w, wi) => next.has(`${li}-${wi}`) && letters.push(w[0])))
    onFill(letters.join(''))
  }
  return (
    <div className="mt-4 rounded-md bg-black/5 px-4 py-3">
      {words.map((ws, li) => (
        <p key={li} className="font-hand text-[1.45rem] leading-snug">
          {ws.map((w, wi) => {
            const key = `${li}-${wi}`
            const on = picked.has(key)
            return (
              <span key={key}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`First letter of "${w.replace(/[^\w']/g, '')}", line ${li + 1}: ${w[0]}`}
                  onClick={() => tap(key)}
                  className={`rounded-sm px-[1px] transition-[background-color,color] duration-150 ${
                    on ? 'bg-[#a8341a] text-white' : 'underline decoration-current/30 decoration-dotted underline-offset-4 hover:bg-[#a8341a]/15'
                  }`}
                >
                  {w[0]}
                </button>
                {w.slice(1)}
                {wi < ws.length - 1 ? ' ' : ''}
              </span>
            )
          })}
        </p>
      ))}
      <p className="mt-2 text-sm font-bold opacity-80">Tap the first letters that spell something. They go into your answer.</p>
    </div>
  )
}

/* ---------- Lock dials that take element symbols ----------
   The dials are a tool to work it out with; they don't type into the answer box
   (that kept mixing dial letters with what the player typed). */
function LockDials({ numbers, symbols }: { numbers: number[]; symbols: string[] }) {
  const [idx, setIdx] = useState<number[]>(numbers.map(() => 0))
  const spin = (d: number, delta: number) => {
    sfx.key()
    setIdx(idx.map((v, i) => (i === d ? (v + delta + symbols.length) % symbols.length : v)))
  }
  const spelled = idx.map((i) => symbols[i]).join('')
  return (
    <div className="mt-5">
      <div className="flex justify-center gap-2 sm:gap-3">
        {numbers.map((n, d) => (
          <div key={d} className="flex flex-col items-center gap-1">
            <span className="tabular font-display text-sm opacity-80">{n}</span>
            <button type="button" className="icon-btn !h-9 !w-12" onClick={() => spin(d, -1)} aria-label={`Dial ${d + 1} up`}>
              <ChevronUp size={18} aria-hidden />
            </button>
            <div className="relative grid h-16 w-12 place-items-center overflow-hidden rounded-md border-2 border-black/70 bg-gradient-to-b from-[#1a1a1a] via-[#3d3d3d] to-[#1a1a1a] sm:w-14">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={idx[d]}
                  className="font-display text-2xl text-[#c8ffc0]"
                  initial={{ y: -24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 24, opacity: 0 }}
                  transition={springs.snappy}
                  aria-live="polite"
                  aria-label={`Dial ${d + 1}: ${symbols[idx[d]]}`}
                >
                  {symbols[idx[d]]}
                </motion.span>
              </AnimatePresence>
            </div>
            <button type="button" className="icon-btn !h-9 !w-12" onClick={() => spin(d, 1)} aria-label={`Dial ${d + 1} down`}>
              <ChevronDown size={18} aria-hidden />
            </button>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-sm font-bold opacity-90" aria-live="polite">
        Turn each dial to the element with that atomic number. The dials spell: <span className="font-display text-base tracking-wide">{spelled}</span>
      </p>
      <p className="text-center text-sm opacity-80">Then type the word into the answer box.</p>
    </div>
  )
}

/* ---------- Hex dials: two hex digits and what they're worth ---------- */
const HEX = '0123456789ABCDEF'
function HexDials() {
  const [d, setD] = useState([0, 0]) // [16s place, 1s place]
  const spin = (i: number, delta: number) => {
    sfx.key()
    setD(d.map((v, j) => (j === i ? (v + delta + 16) % 16 : v)))
  }
  const total = d[0] * 16 + d[1]
  return (
    <div className="mt-5">
      <div className="flex items-start justify-center gap-4">
        {[16, 1].map((place, i) => (
          <div key={place} className="flex flex-col items-center gap-1">
            <span className="text-xs font-bold uppercase tracking-wide opacity-80">{place === 16 ? "16s place" : "1s place"}</span>
            <button type="button" className="icon-btn !h-9 !w-12" onClick={() => spin(i, 1)} aria-label={`${place}s digit up`}>
              <ChevronUp size={18} aria-hidden />
            </button>
            <div className="grid h-16 w-14 place-items-center rounded-md border-2 border-[#3dff7a]/60 bg-black font-display text-3xl text-[#3dff7a]" aria-live="polite" aria-label={`${place}s digit: ${HEX[d[i]]}`}>
              {HEX[d[i]]}
            </div>
            <button type="button" className="icon-btn !h-9 !w-12" onClick={() => spin(i, -1)} aria-label={`${place}s digit down`}>
              <ChevronDown size={18} aria-hidden />
            </button>
            <span className="tabular font-mono text-sm opacity-90">
              {d[i]} × {place} = {d[i] * place}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center font-mono text-sm opacity-90">A=10 B=11 C=12 D=13 E=14 F=15</p>
      <p className="mt-1 text-center font-bold" aria-live="polite">
        Hex <span className="font-display">{HEX[d[0]]}{HEX[d[1]]}</span> = <span className="tabular font-display text-xl text-[#3dff7a]">{total}</span> in decimal
      </p>
    </div>
  )
}

/* ---------- Pocket mirror for the backwards question ---------- */
function PocketMirror({ text }: { text: string }) {
  const [up, setUp] = useState(false)
  return (
    <div className="mt-5">
      <button
        type="button"
        className="btn-game ghost"
        aria-expanded={up}
        onClick={() => {
          sfx.hint()
          setUp((u) => !u)
        }}
      >
        <Sparkles size={18} aria-hidden /> {up ? 'Put the mirror away' : 'Hold up your pocket mirror'}
      </button>
      <AnimatePresence>
        {up && (
          <motion.div
            key="mirror"
            className="relative mt-4 overflow-hidden rounded-[999px] border-[8px] border-[#9aa0aa] px-8 py-6 text-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #eef4ff, #c9d6ee 50%, #f4f8ff)' }}
            initial={{ rotateY: 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 90, opacity: 0, transition: { duration: 0.2 } }}
            transition={springs.gentle}
          >
            <motion.div
              aria-hidden
              className="absolute inset-y-0 w-16 -skew-x-12 bg-white/60"
              initial={{ left: '-20%' }}
              animate={{ left: '120%' }}
              transition={{ duration: 0.9, delay: 0.2 }}
            />
            <p className="relative font-bold text-paper-ink">{text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
