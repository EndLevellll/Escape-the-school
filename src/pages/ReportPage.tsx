/* The ending: Mr. Kevin hands over a school report card listing what the
   player learned. They skipped reflection, but reflected anyway. */
import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { levels } from '../data/levels'
import { story } from '../data/story'
import { MrKevin } from '../components/characters/MrKevin'
import { useGame } from '../game/state'
import { startMusic } from '../game/audio'
import { springs } from '../game/motion'

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.5 } } }
const row = { hidden: { opacity: 0, x: -16 }, visible: { opacity: 1, x: 0, transition: springs.gentle } }

export function ReportPage() {
  const { state, dispatch } = useGame()
  const { wrong, hints, caught, startedAt, finishedAt } = state.stats
  const minutes = finishedAt ? Math.max(1, Math.round((finishedAt - startedAt) / 60000)) : null

  return (
    <main className="relative min-h-dvh overflow-hidden bg-ink px-4 py-8 sm:py-12">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 40%, rgb(255 200 87 / .14), transparent 60%)' }} />
      <div className="relative mx-auto grid max-w-5xl items-end gap-6 md:grid-cols-[16rem_1fr]">
        <motion.div className="flex flex-col items-center" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={springs.gentle}>
          <p className="paper relative mb-3 rounded-2xl px-4 py-3 text-center font-hand text-xl leading-snug">{story.reportQuote}</p>
          <MrKevin mood="smile" className="h-64 md:h-80" title="Mr. Kevin, smiling" />
        </motion.div>

        <motion.section
          aria-labelledby="report-title"
          className="paper relative p-6 pt-8 sm:p-8"
          initial={{ rotate: 4, y: 40, opacity: 0 }}
          animate={{ rotate: -0.6, y: 0, opacity: 1 }}
          transition={{ ...springs.gentle, delay: 0.2 }}
        >
          <span className="tape" aria-hidden />
          <h1 id="report-title" className="font-display text-3xl sm:text-4xl">Reflection Report</h1>
          <p className="font-hand text-xl">Student: you. Teacher: Mr. Kevin. Lunch time reflection: skipped.</p>

          <motion.ul className="mt-5 divide-y-2 divide-dashed divide-paper-ink/15" variants={stagger} initial="hidden" animate="visible">
            {levels.map((l) => (
              <motion.li key={l.id} variants={row} className="flex items-baseline justify-between gap-4 py-2.5">
                <span className="font-display text-base">{l.subject}</span>
                <span className="text-right font-semibold">{l.learned}</span>
              </motion.li>
            ))}
          </motion.ul>

          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Wrong guesses', wrong],
              ['Hints used', hints],
              ['Times caught', caught],
              ['Minutes', minutes ?? '–'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-paper-ink/5 px-3 py-2">
                <dt className="text-xs font-bold">{k}</dt>
                <dd className="tabular font-display text-2xl">{v}</dd>
              </div>
            ))}
          </dl>

          <motion.p
            className="mt-5 inline-block -rotate-3 rounded-md border-4 border-[#3f9a5d] px-3 py-1 font-display text-xl text-[#1f6b3b]"
            initial={{ scale: 2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...springs.snappy, delay: 1.3 }}
          >
            Reflection complete
          </motion.p>

          <div className="mt-6">
            <button
              type="button"
              className="btn-game px-8 py-4 text-xl"
              onClick={() => {
                startMusic()
                dispatch({ type: 'newGame' })
              }}
            >
              <RotateCcw aria-hidden /> Play again
            </button>
          </div>
        </motion.section>
      </div>
    </main>
  )
}
