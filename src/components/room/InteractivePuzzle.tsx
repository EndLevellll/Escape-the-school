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
      return <LockDials numbers={puzzle.numbers} symbols={puzzle.symbols} onFill={onFill} />
    case 'pocketMirror':
      return <PocketMirror text={questionText} />
  }
}

/* ---------- Caesar cipher wheel ---------- */
function CipherWheel({ start }: { start: number }) {
  const [shift, setShift] = useState(start)
  const step = 360 / 26
  const turn = (d: number) => {
    sfx.key()
    setShift((s) => s + d)
  }
  const norm = ((shift % 26) + 26) % 26
  return (
    <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
      <svg viewBox="-110 -110 220 220" className="h-52 w-52 shrink-0" role="img" aria-label={`Cipher wheel. Shift ${norm}: A becomes ${ABC[norm]}`}>
        <circle r="106" fill="#d9c08a" stroke="#6b4a24" strokeWidth="4" />
        {ABC.split('').map((c, i) => {
          const a = ((i * step - 90) * Math.PI) / 180
          return (
            <text key={c} x={Math.cos(a) * 92} y={Math.sin(a) * 92} textAnchor="middle" dominantBaseline="central" fontFamily="Bungee" fontSize="13" fill="#3f2510">
              {c}
            </text>
          )
        })}
        <motion.g animate={{ rotate: -shift * step }} transition={springs.gentle}>
          <circle r="78" fill="#3f2510" />
          {ABC.split('').map((c, i) => {
            const a = ((i * step - 90) * Math.PI) / 180
            return (
              <text key={c} x={Math.cos(a) * 64} y={Math.sin(a) * 64} textAnchor="middle" dominantBaseline="central" fontFamily="Bungee" fontSize="12" fill="#ffc857" transform={`rotate(${i * step} ${Math.cos(a) * 64} ${Math.sin(a) * 64})`}>
                {c}
              </text>
            )
          })}
        </motion.g>
        <circle r="40" fill="#d9c08a" stroke="#6b4a24" strokeWidth="3" />
        <text textAnchor="middle" y="-6" fontFamily="Bungee" fontSize="11" fill="#3f2510">SHIFT</text>
        <text textAnchor="middle" y="14" fontFamily="Bungee" fontSize="20" fill="#a8341a">{norm > 13 ? `-${26 - norm}` : `+${norm}`}</text>
        <path d="M0 -108 L-6 -118 L6 -118 Z" fill="#a8341a" />
      </svg>
      <div className="flex flex-col items-center gap-2 sm:items-start">
        <p className="font-hand text-xl">Outer ring: the plain letter. Inner ring: the coded letter.</p>
        <div className="flex gap-2">
          <button type="button" className="btn-game ghost !min-h-[44px] !px-3 text-sm" onClick={() => turn(-1)} aria-label="Turn the wheel one letter back">
            <ChevronLeft size={18} aria-hidden /> Back
          </button>
          <button type="button" className="btn-game ghost !min-h-[44px] !px-3 text-sm" onClick={() => turn(1)} aria-label="Turn the wheel one letter forward">
            Forward <ChevronRight size={18} aria-hidden />
          </button>
        </div>
        <p className="text-sm font-bold" aria-live="polite">A → {ABC[norm]}, B → {ABC[(norm + 1) % 26]}, C → {ABC[(norm + 2) % 26]}</p>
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

/* ---------- Lock dials that take element symbols ---------- */
function LockDials({ numbers, symbols, onFill }: { numbers: number[]; symbols: string[]; onFill: (v: string) => void }) {
  const [idx, setIdx] = useState<number[]>(numbers.map(() => 0))
  const spin = (d: number, delta: number) => {
    sfx.key()
    const next = idx.map((v, i) => (i === d ? (v + delta + symbols.length) % symbols.length : v))
    setIdx(next)
    onFill(next.map((i) => symbols[i]).join(''))
  }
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
      <p className="mt-3 text-center text-sm font-bold opacity-90">Turn each dial to the element with that atomic number.</p>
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
