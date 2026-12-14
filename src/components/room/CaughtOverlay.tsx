/* When Mr. Kevin reaches you in a hallway, he catches you.
   It's a joke, not a game over: progress is kept and he backs off. */
import { useEffect, useMemo } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MrKevin } from '../characters/MrKevin'
import { Dialog } from '../ui/Dialog'
import { caughtLines } from '../../data/story'
import { useGame } from '../../game/state'
import { sfx } from '../../game/audio'
import { springs } from '../../game/motion'
import { playVoice } from '../../game/voice'

export function CaughtOverlay() {
  const { state, dispatch } = useGame()
  const line = useMemo(() => caughtLines[state.stats.caught % caughtLines.length], [state.stats.caught])

  useEffect(() => {
    if (state.caught) {
      sfx.caught()
      playVoice('caught')
    }
  }, [state.caught])

  return (
    <AnimatePresence>
      {state.caught && (
        <Dialog key="caught" labelledBy="caught-title" dim="heavy" className="max-w-lg">
          <div className="relative flex flex-col items-center text-center">
            <motion.div initial={{ y: 80, scale: 0.6 }} animate={{ y: 0, scale: 1 }} transition={springs.bouncy}>
              <MrKevin className="h-56 sm:h-72" title="Mr. Kevin, arms crossed" />
            </motion.div>
            <motion.h2
              id="caught-title"
              className="-mt-6 rotate-[-6deg] rounded-lg border-4 border-alarm bg-ink px-5 py-1 font-display text-4xl text-alarm sm:text-5xl"
              initial={{ scale: 2.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ ...springs.snappy, delay: 0.25 }}
            >
              Caught!
            </motion.h2>
            <p className="paper relative mt-5 px-5 py-3 font-hand text-2xl">{line}</p>
            <p className="mt-3 text-sm font-semibold text-mist">You keep all your progress, but it costs 10 points of your final grade. He walks you back to the main entrance.</p>
            <button type="button" data-autofocus className="btn-game mt-5" onClick={() => dispatch({ type: 'caughtDone' })}>
              Keep going
            </button>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  )
}
