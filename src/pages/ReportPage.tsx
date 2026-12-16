/* The ending: Mr. Kevin hands over a school report card listing what the
   player learned. They skipped reflection, but reflected anyway. */
import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { levels } from '../data/levels'
import { endings, escapeScore } from '../data/story'
import { houseName, school } from '../data/school'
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
  const score = escapeScore(state.stats)
  const ending = endings.find((e) => score >= e.min) ?? endings[endings.length - 1]
  const excuses = levels.flatMap((l) => l.hotspots).filter((h) => h.kind === 'excuse')
  const foundExcuses = excuses.filter((h) => state.found.includes(h.id))

  return (
    <main className="relative min-h-dvh overflow-hidden bg-ink px-4 py-8 sm:py-12">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 40%, rgb(255 200 87 / .14), transparent 60%)' }} />
      <div className="relative mx-auto grid max-w-5xl items-end gap-6 md:grid-cols-[16rem_1fr]">
        <motion.div className="flex flex-col items-center" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={springs.gentle}>
          <p className="paper relative mb-3 rounded-2xl px-4 py-3 text-center font-hand text-xl leading-snug">{ending.kevin}</p>
          <MrKevin mood={ending.grade === 'C' ? 'stern' : 'smile'} className="h-64 md:h-80" title="Mr. Kevin" />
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
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="font-hand text-xl">
              {school.name ? `${school.name}. ` : ''}Student: you. Teacher: Mr. Kevin. Lunch time reflection: skipped.{state.judge ? ' (Judge mode)' : ''}
            </p>
            <motion.div
              className="grid h-20 w-20 shrink-0 rotate-6 place-items-center rounded-full border-4 border-[#a8341a] font-display text-3xl text-[#a8341a]"
              initial={{ scale: 2.4, opacity: 0, rotate: -30 }}
              animate={{ scale: 1, opacity: 1, rotate: 6 }}
              transition={{ ...springs.snappy, delay: 1.1 }}
              aria-label={`Grade ${ending.grade}`}
            >
              {ending.grade}
            </motion.div>
          </div>
          <p className="mt-1 font-display text-lg text-[#8a5a00]">Title earned: {ending.title}</p>
          {houseName(state.house) && (
            <p
              className="mt-2 inline-block rounded-full px-3 py-1 font-display text-sm text-white"
              style={{ background: school.houses.find((h) => h.id === state.house)?.color }}
            >
              {houseName(state.house)}: +{Math.max(1, Math.round(score / 10))} house points
            </p>
          )}

          <motion.ul className="mt-5 divide-y-2 divide-dashed divide-paper-ink/15" variants={stagger} initial="hidden" animate="visible">
            {levels.map((l) => (
              <motion.li key={l.id} variants={row} className="flex items-baseline justify-between gap-4 py-2.5">
                <span className="font-display text-base">{l.subject}</span>
                <span className="text-right font-semibold">{l.learned}</span>
              </motion.li>
            ))}
          </motion.ul>

          <section aria-labelledby="excuses-title" className="mt-5 rounded-lg border-2 border-dashed border-paper-ink/25 p-4">
            <h2 id="excuses-title" className="font-display text-lg">
              Excuse notes found: {foundExcuses.length} of {excuses.length}
            </h2>
            {foundExcuses.length ? (
              <>
                <p className="text-sm font-semibold">Mr. Kevin reads them out loud, one eyebrow raised:</p>
                <ul className="mt-2 space-y-1">
                  {foundExcuses.map((h) => (
                    <li key={h.id} className="font-hand text-xl leading-snug">{h.text}</li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-sm font-semibold">None! Search the rooms next time. Mr. Kevin hides funny things.</p>
            )}
          </section>

          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              ['Wrong guesses', wrong],
              ['Hints used', hints],
              ['Times caught', caught],
              ['Hid from him', state.stats.hides],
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
                dispatch({ type: 'newGame', house: state.house ?? undefined, judge: state.judge })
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
