/* Opening screen: the BIS yard at night, drawn from photos of the real school.
   One window is lit, Mr. Kevin's silhouette passes it, and his flashlight
   sweeps across the yard. The game ends in this same yard at sunrise. */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Fish, Flame, PawPrint, Play, RotateCcw, X } from 'lucide-react'
import { YardScene } from '../components/scenes/YardScene'
import { SoundToggle } from '../components/ui/SoundToggle'
import { story } from '../data/story'
import { school, type HouseId } from '../data/school'
import { BisEmblem } from '../components/school/BisEmblem'
import { hasProgress, useGame } from '../game/state'
import { sfx, startMusic } from '../game/audio'
import { durations, easings, springs } from '../game/motion'

export function StartScreen() {
  // Music on the title screen. Browsers only allow sound after the player does something,
  // so it starts with the first click, tap or key press anywhere on this screen.
  useEffect(() => {
    const go = () => startMusic()
    const opts = { once: true, capture: true } as const
    window.addEventListener('pointerdown', go, opts)
    window.addEventListener('keydown', go, opts)
    return () => {
      window.removeEventListener('pointerdown', go, opts)
      window.removeEventListener('keydown', go, opts)
    }
  }, [])

  const { state, dispatch } = useGame()
  const saved = hasProgress(state)

  const [picking, setPicking] = useState(false)

  const resume = () => {
    startMusic()
    sfx.door()
    dispatch({ type: 'continue' })
  }
  const start = (house: HouseId, judge: boolean) => {
    startMusic()
    sfx.bell()
    dispatch({ type: 'newGame', house, judge })
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-ink">
      {/* The real BIS yard at night. Every window is dark except one: yours.
          Mr. Kevin walks past it, and his flashlight sweeps the yard. */}
      {/* on phones the yard fills the top half so more of it is visible */}
      <div className="absolute inset-x-0 top-[19%] h-[38%] sm:top-0 sm:h-full">
        <YardScene time={0} gateOpen={false} fit="cover">
          <NightWatch />
        </YardScene>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/20 sm:from-ink/90" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pb-8 pt-4 sm:px-8">
        <div className="flex justify-end">
          <SoundToggle />
        </div>

        {/* The title: an illuminated sign swinging on two wires */}
        <motion.div
          className="mx-auto mt-2 origin-top"
          initial={{ rotate: -8, y: -120, opacity: 0 }}
          animate={{ rotate: 0, y: 0, opacity: 1 }}
          transition={{ ...springs.bouncy, delay: 0.2 }}
        >
          <div className="mx-auto flex w-[70%] justify-between" aria-hidden>
            <span className="h-6 w-0.5 bg-white/40 sm:h-10" />
            <span className="h-6 w-0.5 bg-white/40 sm:h-10" />
          </div>
          <div className="grain relative rounded-xl border-4 border-[#3a0d07] bg-[#7a1d12] px-5 py-3 shadow-[0_0_60px_rgb(228_87_46/0.55),inset_0_0_30px_rgb(0_0_0/0.5)] sm:px-10 sm:py-5">
            <h1 className="text-center font-shade text-[clamp(2rem,7.5vw,5.6rem)] leading-[0.95] text-[#ffb59f] [text-shadow:0_0_18px_rgb(255_120_90/0.9)]">
              <span className="block">Escape</span>
              <span className="block text-[0.55em] tracking-wide">the School</span>
            </h1>
          </div>
          <p className="mx-auto mt-3 flex w-max items-center gap-2 rounded-full border-2 border-[#ffc61a] bg-[#1f3f8f] py-1 pl-1 pr-4 font-display text-xs text-white shadow-lg sm:text-sm">
            <BisEmblem className="h-7 w-7 sm:h-8 sm:w-8" />
            {school.name}
          </p>
        </motion.div>

        <div className="mt-auto grid items-end gap-6 pt-10 md:grid-cols-[minmax(0,26rem)_1fr]">
          {/* Story: a note pushed under the door */}
          <motion.section
            aria-label="Story"
            className="paper relative rotate-[-1.5deg] p-5 pt-6 sm:p-6"
            initial={{ opacity: 0, y: 40, rotate: -6 }}
            animate={{ opacity: 1, y: 0, rotate: -1.5 }}
            transition={{ ...springs.gentle, delay: 0.7 }}
          >
            <span className="tape" aria-hidden />
            <p className="font-hand text-2xl leading-snug sm:text-[1.7rem]">{story.intro[0]}</p>
            <p className="font-hand text-2xl leading-snug text-[#b5361a] sm:text-[1.7rem]">{story.intro[1]}</p>
            <p className="mt-2 font-semibold leading-relaxed">{story.intro[2]}</p>
            <h2 className="mt-4 font-display text-lg">How to play</h2>
            <ol className="mt-1 list-decimal space-y-0.5 pl-6 font-semibold">
              <li>In each room, answer the questions. Stuck? Use a hint: it costs less than a wrong guess.</li>
              <li>Then look around the room to find a hidden digit of the exit code.</li>
              <li>In the hallways, avoid Mr. Kevin: hide if he comes your way.</li>
            </ol>
            <p className="mt-2 text-sm font-bold opacity-75">About 20–30 minutes · 6 rooms · 30 questions. Short on time? Pick Judge mode: about 10 minutes.</p>
          </motion.section>

          <motion.div
            className="flex flex-col items-start gap-3 md:items-end"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: durations.normal, ease: easings.out }}
          >
            {saved ? (
              <>
                <button type="button" className="btn-game pulse-ring px-10 py-4 text-2xl" onClick={resume}>
                  <Play aria-hidden size={26} fill="currentColor" className="ml-0.5" /> Continue
                </button>
                <button type="button" className="btn-game ghost" onClick={() => setPicking(true)}>
                  <RotateCcw aria-hidden size={18} /> New game
                </button>
              </>
            ) : (
              <button type="button" className="btn-game pulse-ring px-12 py-5 text-3xl" onClick={() => setPicking(true)}>
                <Play aria-hidden size={30} fill="currentColor" className="ml-0.5" /> Play
              </button>
            )}
            <p className="text-sm font-semibold text-mist">Best with sound on. Your progress saves automatically.</p>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {picking && <HousePicker key="houses" onPick={start} onClose={() => setPicking(false)} />}
      </AnimatePresence>
    </main>
  )
}

const GAME_MODES = [
  { judge: false, name: 'Full game', text: '30 questions, 20–30 minutes.' },
  { judge: true, name: 'Judge mode', text: '18 questions, about 10 minutes. Choices on the hardest ones, and a slower Mr. Kevin.' },
]
const HOUSE_ICONS = { paw: PawPrint, flame: Flame, fish: Fish }

/** Pick your house before a new game. Mr. Kevin will remember it. */
function HousePicker({ onPick, onClose }: { onPick: (h: HouseId, judge: boolean) => void; onClose: () => void }) {
  const [judge, setJudge] = useState(false)
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/80 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      onClick={onClose}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="house-title"
        className="paper relative w-full max-w-lg p-6 pt-8"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
        transition={springs.gentle}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="tape" aria-hidden />
        <button type="button" onClick={onClose} className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full transition-[background-color,transform] duration-150 hover:bg-paper-ink/10 active:scale-95" aria-label="Close">
          <X size={20} aria-hidden />
        </button>
        <fieldset>
          <legend className="font-display text-lg">Which game?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {GAME_MODES.map((m) => (
              <label
                key={m.name}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border-[3px] px-3 py-2.5 transition-[border-color,background-color] duration-150 has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#1f3f8f] ${
                  judge === m.judge ? 'border-[#1f3f8f] bg-[#1f3f8f]/10' : 'border-paper-ink/20 hover:border-paper-ink/40'
                }`}
              >
                <input type="radio" name="game-mode" className="mt-1 h-4 w-4 accent-[#1f3f8f]" checked={judge === m.judge} onChange={() => setJudge(m.judge)} />
                <span>
                  <span className="block font-display">{m.name}</span>
                  <span className="block text-sm font-semibold leading-snug">{m.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <h2 id="house-title" className="mt-5 font-display text-2xl">Which house are you in?</h2>
        <p className="mt-1 font-semibold">Every right answer earns points for your house. Mr. Kevin will know who to blame.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {school.houses.map((h, i) => {
            const Icon = HOUSE_ICONS[h.icon]
            return (
              <button
                key={h.id}
                type="button"
                autoFocus={i === 0}
                onClick={() => onPick(h.id, judge)}
                className="flex min-h-[60px] items-center gap-3 rounded-xl border-4 bg-white px-3 py-3 text-left font-display text-lg shadow-[0_1px_2px_rgb(0_0_0/0.12),0_6px_14px_rgb(0_0_0/0.12)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgb(0_0_0/0.14),0_10px_20px_rgb(0_0_0/0.16)] active:translate-y-0 active:scale-[0.97] focus-visible:outline-4 focus-visible:outline-offset-2 sm:flex-col sm:text-center"
                style={{ borderColor: h.color, outlineColor: h.color }}
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-white" style={{ background: h.color }}>
                  <Icon size={26} aria-hidden />
                </span>
                {h.name}
              </button>
            )
          })}
        </div>
      </motion.div>
    </motion.div>
  )
}

/** Night-time layers on top of the yard (same 1600 × 900 coordinates). */
function NightWatch() {
  return (
    <g>
      <defs>
        <clipPath id="lit-window">
          <rect x="203" y="223" width="74" height="64" />
        </clipPath>
        <radialGradient id="window-glow">
          <stop offset="0" stopColor="#ffd76a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd76a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="torch" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff3b0" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff3b0" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* glow around the one lit window */}
      <motion.circle cx="240" cy="255" r="120" fill="url(#window-glow)" animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 3, repeat: Infinity }} />

      {/* Mr. Kevin's silhouette walking past the lit window */}
      <g clipPath="url(#lit-window)">
        <motion.g
          initial={{ x: -60 }}
          animate={{ x: [-60, 140, 140, -60] }}
          transition={{ duration: 9, times: [0, 0.35, 0.6, 1], repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut', delay: 1.5 }}
        >
          <circle cx="215" cy="248" r="12" fill="#14121c" />
          <path d="M193 290 Q195 262 215 262 Q235 262 237 290 Z" fill="#14121c" />
        </motion.g>
      </g>
      <path d="M243 223V287" stroke="#3a3f47" strokeWidth="4" />

      {/* his flashlight shines out of the window and sweeps the yard */}
      <motion.path
        d="M262 262 L1400 560 L1400 900 Z"
        fill="url(#torch)"
        style={{ transformOrigin: '262px 262px', transformBox: 'view-box', mixBlendMode: 'screen' }}
        animate={{ rotate: [-14, 6, -14] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      
    </g>
  )
}
