/* Top bar shown in the school: rooms cleared, the exit-code notebook,
   Mr. Kevin's pursuit meter, sound and restart. */
import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { DoorClosed, DoorOpen, RotateCcw, Footprints, StickyNote } from 'lucide-react'
import { levels } from '../../data/levels'
import { pursuitLabels } from '../../data/story'
import { threatBand, useGame } from '../../game/state'
import { springs } from '../../game/motion'
import { SoundToggle } from '../ui/SoundToggle'
import { Dialog } from '../ui/Dialog'

export function Hud({ left }: { left?: ReactNode }) {
  const { state, dispatch } = useGame()
  const excuses = levels.flatMap((l) => l.hotspots).filter((h) => h.kind === 'excuse')
  const excusesFound = excuses.filter((h) => state.found.includes(h.id)).length
  const [confirm, setConfirm] = useState(false)
  const done = state.cleared.length

  return (
    <header className="relative z-30 flex flex-wrap items-center gap-x-3 gap-y-2 border-b-2 border-black/40 bg-[#0e1024]/90 px-3 py-2 sm:px-4">
      {left}

      {/* Rooms cleared */}
      <div className="flex items-center gap-2" aria-label={`${done} of ${levels.length} rooms cleared`}>
        <ol className="flex gap-1" aria-hidden>
          {levels.map((l) => {
            const cleared = state.cleared.includes(l.id)
            return (
              <li key={l.id} title={`${l.name}${cleared ? ' (cleared)' : ''}`}>
                {cleared ? (
                  <DoorOpen size={18} className="text-mint" />
                ) : (
                  <DoorClosed size={18} className="text-mist/50" />
                )}
              </li>
            )
          })}
        </ol>
        <span className="font-display text-sm tabular text-white">
          {done}/{levels.length}
        </span>
      </div>

      <CodeNotebook />

      {/* Excuse notes collected so far (read out in the Reflection Report) */}
      <span
        className="hidden items-center gap-1.5 rounded-lg border-2 border-white/15 px-2 py-1 text-white md:inline-flex"
        title="Excuse notes found. Search the rooms for more."
        aria-label={`Excuse notes found: ${excusesFound} of ${excuses.length}`}
      >
        <StickyNote size={16} aria-hidden className="text-amber" />
        <span className="font-display text-sm tabular">{excusesFound}/{excuses.length}</span>
      </span>

      <div className="ml-auto flex items-center gap-2">
        <PursuitMeter threat={state.threat} />
        <SoundToggle />
        <button type="button" className="icon-btn" aria-label="Restart the game" title="Restart" onClick={() => setConfirm(true)}>
          <RotateCcw size={20} aria-hidden />
        </button>
      </div>

      <AnimatePresence>
        {confirm && (
          <Dialog key="restart" labelledBy="restart-title" onClose={() => setConfirm(false)} className="max-w-sm">
            <div className="paper relative p-6 pt-7">
              <span className="tape" aria-hidden />
              <h2 id="restart-title" className="font-display text-xl">Start over?</h2>
              <p className="mt-2 font-semibold">
                This clears every room you've unlocked and your code digits.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" className="btn-game alarm" onClick={() => dispatch({ type: 'reset' })}>
                  Restart game
                </button>
                <button type="button" data-autofocus className="btn-game ghost" onClick={() => setConfirm(false)}>
                  Keep playing
                </button>
              </div>
            </div>
          </Dialog>
        )}
      </AnimatePresence>
    </header>
  )
}

/** The five exit-code digits, revealed one per room. */
export function CodeNotebook({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const { state } = useGame()
  const slots = levels.filter((l) => l.digit !== null)
  const big = size === 'lg'
  return (
    <div className="flex items-center gap-2">
      <span className={`font-hand text-mist ${big ? 'text-xl' : 'text-base'}`}>Exit code</span>
      <ol className="flex gap-1" aria-label="Exit code digits found so far">
        {slots.map((l) => {
          const got = state.cleared.includes(l.id)
          return (
            <li
              key={l.id}
              className={`grid place-items-center rounded-md border-2 font-display tabular ${
                big ? 'h-14 w-11 text-3xl' : 'h-8 w-6 text-base'
              } ${got ? 'border-amber bg-paper text-paper-ink' : 'border-white/25 bg-white/5 text-white/30'}`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={got ? 'd' : 'q'}
                  initial={{ rotateX: 90, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  exit={{ rotateX: -90, opacity: 0 }}
                  transition={springs.snappy}
                >
                  {got ? l.digit : '?'}
                </motion.span>
              </AnimatePresence>
              <span className="sr-only">{got ? `digit ${l.digit}` : 'not found yet'}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** How close Mr. Kevin is: four footprints that light up red. */
export function PursuitMeter({ threat }: { threat: number }) {
  const band = threatBand(threat)
  return (
    <div
      className="flex items-center gap-2 rounded-xl border-2 border-white/10 bg-black/30 px-2 py-1"
      role="meter"
      aria-label="How close Mr. Kevin is"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(threat)}
      aria-valuetext={pursuitLabels[band]}
    >
      <div className="flex gap-0.5" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            animate={i <= band ? { opacity: 1, scale: i === band && band === 3 ? [1, 1.25, 1] : 1 } : { opacity: 0.25, scale: 1 }}
            transition={band === 3 ? { repeat: Infinity, duration: 0.8 } : springs.snappy}
            className={i <= band ? 'text-alarm' : 'text-white'}
          >
            <Footprints size={16} />
          </motion.span>
        ))}
      </div>
      <span className="hidden text-xs font-bold text-mist md:inline">{pursuitLabels[band]}</span>
    </div>
  )
}
