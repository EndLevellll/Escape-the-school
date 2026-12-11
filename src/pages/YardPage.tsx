/* The Yard Escape: the final level, set in the real BIS yard.
   The exit door opens onto the balcony. Run down the outdoor stairs, pick a
   route across the yard (the long walkway or the fast slide), answering quick
   questions from every room while Mr. Kevin closes in, then score a basket to
   open the gate. */
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, FileText, Footprints, Shield, Zap } from 'lucide-react'
import { YardScene } from '../components/scenes/YardScene'
import { Student } from '../components/characters/Student'
import { MrKevin } from '../components/characters/MrKevin'
import { Hud } from '../components/hud/Hud'
import { levels } from '../data/levels'
import { story } from '../data/story'
import { school } from '../data/school'
import { useGame } from '../game/state'
import { isCorrect } from '../game/answers'
import { sfx } from '../game/audio'
import { springs } from '../game/motion'
import type { Question } from '../game/types'

type P = [number, number] // % of the scene: x, y (feet)
const GROUND = 84.4
const YARD = {
  door: [20.5, 46.7] as P,
  balcony: [28.1, 46.7] as P,
  stairsBottom: [36.6, GROUND] as P,
  ladderBase: [39.4, GROUND] as P,
  ladderTop: [41.3, 58.9] as P,
  slideTop: [50, 58.9] as P,
  slideBottom: [62.2, GROUND] as P,
  walkwayMid: [57, 58.9] as P,
  walkwayEnd: [73.5, 58.9] as P,
  towerBottom: [73.5, GROUND] as P,
  shotSpot: [82, GROUND] as P,
  gate: [98, GROUND] as P,
  street: [108, GROUND] as P,
  kevinStop: [66, GROUND] as P,
}

type Stage = 'intro' | 'running' | 'choose' | 'route' | 'court' | 'won'
type Route = 'walkway' | 'slide'
/** How much a wrong answer closes the gap. */
const COST: Record<Route | 'court', number> = { walkway: 14, slide: 32, court: 22 }

export function YardPage() {
  const { state, dispatch } = useGame()
  const [stage, setStage] = useState<Stage>('intro')
  const [route, setRoute] = useState<Route | null>(null)
  const [step, setStep] = useState(0) // questions answered on the current route
  const [gap, setGap] = useState(70) // 0 = he catches you
  const [trail, setTrail] = useState<P[]>([YARD.door])
  const [moving, setMoving] = useState<{ path: P[]; ms: number; n: number } | null>(null)
  const [shot, setShot] = useState<{ n: number; made: boolean } | undefined>()
  const [ducked, setDucked] = useState(false)
  const [status, setStatus] = useState('')
  const qIndex = useRef(0)
  const scroller = useRef<HTMLDivElement>(null)

  /** On narrow screens the yard scrolls sideways: keep the student in view. */
  const follow = (x: number) => {
    const el = scroller.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: (x / 100) * el.scrollWidth - el.clientWidth / 2, behavior: 'smooth' })
  }

  // Quick questions from every room: the easier ones without pictures or puzzles.
  const pool = useMemo(() => {
    const qs = levels.flatMap((l) =>
      l.questions
        .filter((q) => (q.difficulty === 'Basic' || q.difficulty === 'Medium') && !q.visual && !q.interactive && !q.mirror)
        .map((q) => ({ q, room: l.name })),
    )
    return qs.sort(() => Math.random() - 0.5)
  }, [])
  const [current, setCurrent] = useState(() => pool[0])
  const nextQuestion = () => {
    qIndex.current = (qIndex.current + 1) % pool.length
    setCurrent(pool[qIndex.current])
  }

  const here = trail[trail.length - 1]

  /** Move the student along waypoints, then add them to the trail. */
  const run = (path: P[], ms: number) =>
    new Promise<void>((resolve) => {
      const steps = window.setInterval(() => sfx.step(), 260)
      setMoving({ path: [here, ...path], ms, n: Date.now() })
      follow(path[path.length - 1][0])
      window.setTimeout(() => {
        window.clearInterval(steps)
        setTrail((t) => [...t, ...path])
        setMoving(null)
        resolve()
      }, ms)
    })

  const start = async () => {
    setStage('running')
    sfx.door()
    setStatus('You burst out onto the balcony and run down the stairs.')
    window.setTimeout(() => sfx.kevin(), 900)
    await run([YARD.balcony, YARD.stairsBottom], 2200)
    setStatus('You reach the yard. Pick your way to the gate.')
    setStage('choose')
  }

  const pickRoute = (r: Route) => {
    sfx.click()
    setRoute(r)
    setStep(0)
    setStage('route')
    setStatus(r === 'walkway' ? 'The walkway: two questions to cross it.' : 'The slide: one question, then whoosh.')
  }

  const correct = async () => {
    sfx.correct()
    if (stage === 'court') {
      setShot({ n: Date.now(), made: true })
      setStatus('Swish! The gate swings open.')
      setStage('won')
      window.setTimeout(() => sfx.unlock(), 1200)
      window.setTimeout(() => sfx.fanfare(), 1500)
      window.setTimeout(() => void run([YARD.gate, YARD.street], 2000), 1500)
      return
    }
    nextQuestion()
    setGap((g) => Math.min(100, g + 8))
    if (route === 'slide') {
      setStatus('Up the ladder and down the slide!')
      setStage('running')
      await run([YARD.ladderBase, YARD.ladderTop, YARD.slideTop, YARD.slideBottom, YARD.shotSpot], 3000)
      toCourt()
    } else if (step === 0) {
      setStep(1)
      setStatus('Up the ladder and onto the walkway. One more question to cross.')
      setStage('running')
      await run([YARD.ladderBase, YARD.ladderTop, YARD.walkwayMid], 2200)
      setStage('route')
    } else {
      setStatus('Across the walkway and down the tower!')
      setStage('running')
      await run([YARD.walkwayEnd, YARD.towerBottom, YARD.shotSpot], 2400)
      toCourt()
    }
  }

  const toCourt = () => {
    setStage('court')
    setStatus('The gate is locked. Score a basket to open it: answer the question to shoot.')
  }

  const wrong = () => {
    sfx.wrong()
    const cost = COST[stage === 'court' ? 'court' : route ?? 'walkway']
    if (stage === 'court') setShot({ n: Date.now(), made: false })
    const g = gap - cost
    if (g <= 0) {
      setGap(45)
      setStatus('He caught up with you!')
      dispatch({ type: 'caughtNow' })
    } else {
      setGap(g)
      setStatus(stage === 'court' ? 'Clank! It bounces off the rim. He’s getting closer.' : 'Wrong! Mr. Kevin is getting closer.')
    }
  }

  const duck = () => {
    sfx.locked()
    setDucked(true)
    setGap((g) => g + 35)
    setStatus('You hide behind the big tree. He runs right past… then turns around.')
  }

  // Mr. Kevin follows your trail, `gap` behind you.
  const kevin = useMemo(() => pointBehind(trail, gap * 0.45), [trail, gap])
  const time: 0 | 1 | 2 = stage === 'won' ? 2 : stage === 'court' || (route && step > 0) ? 1 : 0
  const finished = stage === 'won' && trail[trail.length - 1] === YARD.street

  return (
    <div className="flex min-h-dvh flex-col bg-ink">
      <Hud />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-3 pb-8 pt-3 sm:px-6">
        <div>
          <p className="font-hand text-xl text-amber">Final level · {school.name}</p>
          <h1 className="font-display text-3xl leading-none sm:text-4xl">The Yard Escape</h1>
        </div>

        {/* The yard */}
        <div ref={scroller} className="no-scrollbar overflow-x-auto rounded-2xl border-4 border-[#1a2a5c] shadow-[0_20px_60px_rgb(0_0_0/0.6)]">
          <div className="relative aspect-[16/9] min-w-[640px] overflow-hidden">
            <YardScene time={time} gateOpen={stage === 'won'} shot={shot} />

            {/* Mr. Kevin */}
            <AnimatePresence>
              {stage !== 'intro' && (
                <motion.div
                  key="kevin"
                  className="absolute h-[24%] -translate-x-1/2 -translate-y-full"
                  initial={{ opacity: 0, left: `${YARD.door[0]}%`, top: `${YARD.door[1]}%` }}
                  animate={{
                    opacity: 1,
                    left: `${(stage === 'won' ? YARD.kevinStop : kevin)[0]}%`,
                    top: `${(stage === 'won' ? YARD.kevinStop : kevin)[1]}%`,
                  }}
                  transition={{ duration: stage === 'won' ? 1.4 : 1.8, ease: 'easeInOut', delay: stage === 'running' && trail.length === 1 ? 0.9 : 0 }}
                >
                  <MrKevin fullBody hat walking={stage === 'running'} stepSeconds={0.6} mood={stage === 'won' ? 'shock' : 'stern'} className="h-full" title="Mr. Kevin, chasing you" />
                  <AnimatePresence>
                    {stage === 'won' && (
                      <motion.p
                        className="absolute -top-14 left-1/2 w-max max-w-[13rem] -translate-x-1/2 rounded-2xl border-[3px] border-paper-ink bg-paper px-3 py-1.5 text-center font-hand text-lg leading-tight text-paper-ink shadow-lg"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ ...springs.bouncy, delay: 1.8 }}
                      >
                        {story.escapeLine}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

            {/* You */}
            <motion.div
              className="absolute h-[13%] -translate-x-1/2 -translate-y-full"
              initial={false}
              animate={
                moving
                  ? { left: moving.path.map((p) => `${p[0]}%`), top: moving.path.map((p) => `${p[1]}%`) }
                  : { left: `${here[0]}%`, top: `${here[1]}%` }
              }
              transition={moving ? { duration: moving.ms / 1000, ease: 'linear' } : { duration: 0 }}
            >
              <Student house={state.house} walking={!!moving} className="h-full" />
            </motion.div>
          </div>
        </div>

        {/* How close is he? */}
        <div className="flex items-center gap-3" role="meter" aria-label="Distance from Mr. Kevin" aria-valuemin={0} aria-valuemax={100} aria-valuenow={gap}>
          <span className="shrink-0 text-sm font-bold text-mist">Mr. Kevin</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div className={`h-full ${gap < 35 ? 'bg-alarm' : gap < 60 ? 'bg-amber' : 'bg-mint'}`} animate={{ width: `${gap}%` }} transition={springs.gentle} />
          </div>
          <span className="shrink-0 text-sm font-bold text-mist">You</span>
        </div>
        <p className="sr-only" aria-live="polite">{status}</p>

        {/* What to do now */}
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <Panel key="intro">
              <p className="font-hand text-2xl leading-snug">
                Beep-beep-beep. <strong>The code works!</strong> The exit door clicks open… onto the balcony above the yard.
              </p>
              <p className="mt-2 font-semibold">
                Mr. Kevin is right behind you. Get across the yard to the gate: run down the stairs, cross the yard, and score a basket to open the gate.
              </p>
              <button type="button" autoFocus className="btn-game mt-4" onClick={start}>
                <Footprints aria-hidden /> Run!
              </button>
            </Panel>
          )}

          {stage === 'choose' && (
            <Panel key="choose">
              <h2 className="font-display text-2xl">Which way?</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <RouteButton autoFocus icon={<Shield aria-hidden />} title="The wooden walkway" text="Two questions. Longer, but the bridge is narrow, so wrong answers cost you less." onClick={() => pickRoute('walkway')} />
                <RouteButton icon={<Zap aria-hidden />} title="The slide" text="One question. Fastest way down, but if you get it wrong he's right on you." onClick={() => pickRoute('slide')} />
              </div>
            </Panel>
          )}

          {(stage === 'route' || stage === 'court') && current && (
            <Panel key={`q-${current.q.q}`}>
              <QuickQuestion
                title={stage === 'court' ? 'Shoot! Answer to score' : `Quick! A question from the ${current.room}`}
                q={current.q}
                onCorrect={correct}
                onWrong={wrong}
              />
              {gap < 40 && !ducked && stage === 'route' && (
                <button type="button" className="btn-game ghost mt-3 !min-h-[44px] text-sm" onClick={duck}>
                  Hide behind the big tree
                </button>
              )}
            </Panel>
          )}

          {stage === 'running' && (
            <Panel key="running">
              <p className="font-hand text-2xl" aria-hidden>{status}</p>
            </Panel>
          )}

          {stage === 'won' && (
            <Panel key="won">
              <motion.p className="font-shade text-[clamp(2.2rem,7vw,4.5rem)] leading-none text-[#7a1d12]" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springs.bouncy}>
                You escaped!
              </motion.p>
              <p className="mt-2 font-semibold">The sun comes up over the mountains. Mr. Kevin stops at the edge of the court, out of breath.</p>
              <AnimatePresence>
                {finished && (
                  <motion.button
                    type="button"
                    autoFocus
                    className="btn-game mt-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => dispatch({ type: 'finish' })}
                  >
                    <FileText aria-hidden /> Read your Reflection Report
                  </motion.button>
                )}
              </AnimatePresence>
            </Panel>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <motion.section
      className="paper relative p-5 pt-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={springs.gentle}
    >
      <span className="tape" aria-hidden />
      {children}
    </motion.section>
  )
}

function RouteButton({ icon, title, text, onClick, autoFocus }: { icon: React.ReactNode; title: string; text: string; onClick: () => void; autoFocus?: boolean }) {
  return (
    <button
      type="button"
      autoFocus={autoFocus}
      onClick={onClick}
      className="flex items-start gap-3 rounded-xl border-[3px] border-paper-ink bg-white px-4 py-3 text-left transition-[background-color,transform] duration-150 hover:bg-[#fff6d6] active:scale-[0.98]"
    >
      <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-amber text-paper-ink">{icon}</span>
      <span>
        <span className="block font-display text-lg">{title}</span>
        <span className="block font-semibold leading-snug">{text}</span>
      </span>
    </button>
  )
}

function QuickQuestion({ title, q, onCorrect, onWrong }: { title: string; q: Question; onCorrect: () => void; onWrong: () => void }) {
  const [value, setValue] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    input.current?.focus()
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (busy || !value.trim()) return
    if (/[Ѐ-ӿ]/.test(value)) {
      setFeedback(`Mr. Kevin: "${school.lines.english}"`)
      return
    }
    if (isCorrect(value, q.answers)) {
      setBusy(true)
      setFeedback(null)
      onCorrect()
      return
    }
    setFeedback(`Not quite. Hint: ${q.hints[0]}`)
    onWrong()
    input.current?.select()
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2 className="font-display text-lg">{title}</h2>
      <p data-yard-question className="mt-1 text-xl font-bold leading-snug">{q.q}</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          ref={input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Your answer"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="min-h-[52px] w-full min-w-0 flex-1 rounded-xl border-[3px] border-paper-ink bg-white px-4 font-hand text-2xl text-paper-ink outline-none focus:border-amber-deep focus:shadow-[0_0_0_4px_rgb(255_200_87/0.45)]"
          placeholder="Type it here…"
        />
        <button type="submit" className="btn-game shrink-0">
          Go <ArrowRight size={18} aria-hidden />
        </button>
      </div>
      <p className="mt-2 min-h-[1.5rem] font-bold text-[#a8341a]" aria-live="polite">{feedback}</p>
    </form>
  )
}

/** The point `dist` (in % units) back along the trail from its end. */
function pointBehind(trail: P[], dist: number): P {
  let left = dist
  for (let i = trail.length - 1; i > 0; i--) {
    const [x1, y1] = trail[i]
    const [x0, y0] = trail[i - 1]
    const len = Math.hypot(x1 - x0, y1 - y0)
    if (len >= left) {
      const t = left / len
      return [x1 + (x0 - x1) * t, y1 + (y0 - y1) * t]
    }
    left -= len
  }
  return trail[0]
}
