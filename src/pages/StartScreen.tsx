/* Opening screen: a dark corridor, Mr. Kevin at the far end, and the
   title hanging from the ceiling like a lit exit sign. */
import { motion } from 'motion/react'
import { Play, RotateCcw } from 'lucide-react'
import { HallwayScene } from '../components/scenes/HallwayScene'
import { MrKevin } from '../components/characters/MrKevin'
import { SoundToggle } from '../components/ui/SoundToggle'
import { story } from '../data/story'
import { school } from '../data/school'
import { BisEmblem } from '../components/school/BisEmblem'
import { hasProgress, useGame } from '../game/state'
import { sfx, startMusic } from '../game/audio'
import { durations, easings, springs } from '../game/motion'

export function StartScreen() {
  const { state, dispatch } = useGame()
  const saved = hasProgress(state)

  const begin = (type: 'newGame' | 'continue') => {
    startMusic()
    sfx.door()
    dispatch({ type })
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-ink">
      <HallwayScene className="absolute inset-x-0 top-0 h-[60%] sm:h-full" beam>
        {/* Mr. Kevin waits at the end of the corridor, flashlight sweeping */}
        <motion.div
          className="h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: durations.slow }}
        >
          <MrKevin fullBody silhouette className="h-full" title="Mr. Kevin, waiting at the end of the hallway" />
        </motion.div>
      </HallwayScene>
      {/* on phones the hallway takes the top of the screen and fades into the note area */}
      <div aria-hidden className="absolute inset-x-0 top-[45%] h-[15%] bg-gradient-to-b from-transparent to-ink sm:hidden" />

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
          </motion.section>

          <motion.div
            className="flex flex-col items-start gap-3 md:items-end"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: durations.normal, ease: easings.out }}
          >
            {saved ? (
              <>
                <button type="button" className="btn-game pulse-ring px-10 py-4 text-2xl" onClick={() => begin('continue')}>
                  <Play aria-hidden size={26} fill="currentColor" className="ml-0.5" /> Continue
                </button>
                <button type="button" className="btn-game ghost" onClick={() => begin('newGame')}>
                  <RotateCcw aria-hidden size={18} /> New game
                </button>
              </>
            ) : (
              <button type="button" className="btn-game pulse-ring px-12 py-5 text-3xl" onClick={() => begin('newGame')}>
                <Play aria-hidden size={30} fill="currentColor" className="ml-0.5" /> Play
              </button>
            )}
            <p className="text-sm font-semibold text-mist">Best with sound on. Your progress saves automatically.</p>
          </motion.div>
        </div>
      </div>
    </main>
  )
}
