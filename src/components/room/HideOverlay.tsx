/* When the pursuit meter fills up, Mr. Kevin comes looking.
   The player has a few seconds to pick a hiding place that ISN'T in his
   flashlight beam. Hide well → he walks past. Too slow or in the light → caught. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Armchair, DoorClosed, DoorOpen, Flashlight } from 'lucide-react'
import { Dialog } from '../ui/Dialog'
import { MrKevin } from '../characters/MrKevin'
import { useGame } from '../../game/state'
import { sfx } from '../../game/audio'
import { springs } from '../../game/motion'

const SECONDS = 7
const SPOTS = [
  { id: 'locker', label: 'Locker', Icon: DoorClosed },
  { id: 'desk', label: 'Under the desk', Icon: Armchair },
  { id: 'door', label: 'Behind the door', Icon: DoorOpen },
]

export function HideOverlay() {
  const { state, dispatch } = useGame()
  return <AnimatePresence>{state.hunt && <HideMoment key={`hunt-${state.stats.hides}-${state.stats.caught}`} onHid={() => dispatch({ type: 'hid' })} onCaught={() => dispatch({ type: 'caughtNow' })} />}</AnimatePresence>
}

function HideMoment({ onHid, onCaught }: { onHid: () => void; onCaught: () => void }) {
  const lit = useMemo(() => Math.floor(Math.random() * SPOTS.length), [])
  const [phase, setPhase] = useState<'choose' | 'hiding' | 'safe'>('choose')
  const [left, setLeft] = useState(SECONDS)
  const done = useRef(false)

  useEffect(() => {
    sfx.kevin()
  }, [])

  // countdown while choosing
  useEffect(() => {
    if (phase !== 'choose') return
    if (left <= 0) {
      if (!done.current) {
        done.current = true
        onCaught()
      }
      return
    }
    const t = window.setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => window.clearTimeout(t)
  }, [left, phase, onCaught])

  // footsteps while hiding, then he walks past
  useEffect(() => {
    if (phase !== 'hiding') return
    const steps = [0, 450, 900, 1350, 1800].map((ms) => window.setTimeout(() => sfx.step(), ms))
    const t = window.setTimeout(() => {
      sfx.correct()
      setPhase('safe')
    }, 2600)
    return () => [...steps, t].forEach((id) => window.clearTimeout(id))
  }, [phase])

  const choose = (i: number) => {
    if (phase !== 'choose' || done.current) return
    if (i === lit) {
      done.current = true
      sfx.wrong()
      onCaught()
      return
    }
    sfx.locked()
    setPhase('hiding')
  }

  return (
    <Dialog labelledBy="hide-title" dim="heavy" className="max-w-xl">
      <div className="relative overflow-hidden rounded-2xl border-2 border-alarm/60 bg-ink p-5 text-center sm:p-7">
        {phase === 'choose' && (
          <>
            <motion.h2 id="hide-title" className="font-display text-4xl text-alarm sm:text-5xl" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springs.snappy}>
              Footsteps! Hide!
            </motion.h2>
            <p className="mt-2 font-semibold text-mist">
              Mr. Kevin is coming. Pick a hiding place that is <strong className="text-white">not</strong> in his flashlight beam.
            </p>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10" role="timer" aria-label={`${left} seconds left`}>
              <motion.div className="h-full bg-alarm" initial={{ width: '100%' }} animate={{ width: '0%' }} transition={{ duration: SECONDS, ease: 'linear' }} />
            </div>
            <p className="tabular mt-1 font-display text-lg" aria-live="polite">{left}</p>
            <ul className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
              {SPOTS.map(({ id, label, Icon }, i) => (
                <li key={id}>
                  <button
                    type="button"
                    data-autofocus={i === (lit + 1) % SPOTS.length ? true : undefined}
                    onClick={() => choose(i)}
                    aria-label={`${label}${i === lit ? ' (in the flashlight beam)' : ''}`}
                    className={`relative flex min-h-[120px] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 px-2 font-bold transition-[border-color,transform] duration-150 active:scale-95 ${
                      i === lit ? 'border-amber bg-amber/25 text-white' : 'border-white/15 bg-black/40 text-white hover:border-white/50'
                    }`}
                  >
                    {i === lit && (
                      <motion.span
                        aria-hidden
                        className="pointer-events-none absolute inset-0"
                        style={{ background: 'radial-gradient(circle at 50% 40%, rgb(255 230 160 / .55), transparent 70%)' }}
                        animate={{ opacity: [0.6, 1, 0.6] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                      />
                    )}
                    {i === lit && <Flashlight aria-hidden size={18} className="absolute right-2 top-2 text-amber" />}
                    <Icon aria-hidden size={36} strokeWidth={1.6} />
                    <span className="relative text-sm leading-tight sm:text-base">{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {phase === 'hiding' && (
          <div className="py-4">
            <h2 id="hide-title" className="font-display text-3xl">Hold your breath…</h2>
            <div className="relative mt-6 h-48 overflow-hidden">
              <motion.div className="absolute bottom-0 h-full" initial={{ x: '-40%' }} animate={{ x: '130%' }} transition={{ duration: 2.4, ease: 'linear' }} style={{ left: 0 }}>
                <MrKevin fullBody silhouette walking look="right" stepSeconds={0.8} className="h-full" title="Mr. Kevin walking past" />
              </motion.div>
            </div>
            <p className="mt-2 font-hand text-2xl text-mist" aria-live="polite">Step… step… step…</p>
          </div>
        )}

        {phase === 'safe' && (
          <motion.div className="py-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={springs.gentle}>
            <h2 id="hide-title" className="font-display text-4xl text-mint">He walked past!</h2>
            <p className="mt-2 font-hand text-2xl text-mist">“Hmm. Could have sworn I heard someone…”</p>
            <p className="mt-2 text-sm font-semibold text-mist">The footsteps fade. You've bought yourself some time.</p>
            <button type="button" autoFocus className="btn-game mint mt-5" onClick={onHid}>
              Phew. Keep going
            </button>
          </motion.div>
        )}
      </div>
    </Dialog>
  )
}
