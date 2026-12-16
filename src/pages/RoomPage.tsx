/* One room: the question written on the room's object, the answer card,
   lesson cards after each correct answer, and the exit-code digit at the end.
   Every room uses this same page; the content comes from data/levels.ts. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check, KeyRound, Sparkles } from 'lucide-react'
import { levels, roomQuestions } from '../data/levels'
import { houseTaunts, kevinTaunts, roomStartLines } from '../data/story'
import { houseName } from '../data/school'
import { Hud } from '../components/hud/Hud'
import { Dialog } from '../components/ui/Dialog'
import { RoomScene } from '../components/room/RoomScene'
import { Surface } from '../components/room/Surface'
import { QuestionVisual } from '../components/room/QuestionVisual'
import { AnswerCard } from '../components/room/AnswerCard'
import { KevinPeek } from '../components/room/KevinPeek'
import { LookAround } from '../components/room/LookAround'
import { InteractivePuzzle } from '../components/room/InteractivePuzzle'
import { playVoice } from '../game/voice'
import { school } from '../data/school'
import { MrKevin } from '../components/characters/MrKevin'
import { threatBand, useGame } from '../game/state'
import { sfx } from '../game/audio'
import { springs } from '../game/motion'
import type { Question } from '../game/types'

export function RoomPage() {
  const { state, dispatch } = useGame()
  const level = levels.find((l) => l.id === state.room) ?? levels[0]
  const questions = useMemo(() => roomQuestions(level, state.judge), [level, state.judge])
  const count = questions.length === 3 ? 'Three' : 'Five'
  const index = state.progress[level.id]
  const done = index >= questions.length
  const alreadyCleared = state.cleared.includes(level.id)
  const isCafe = level.id === 'cafeteria'

  const [showIntro, setShowIntro] = useState(index === 0 && !alreadyCleared)
  const [lesson, setLesson] = useState<{ q: Question; given: string; n: number } | null>(null)
  const [burst, setBurst] = useState(0)
  const [peek, setPeek] = useState<{ line: string; key: number } | null>(null)
  const peekTimer = useRef<number>()
  const [cafeLine, setCafeLine] = useState(`${roomStartLines.cafeteria} ${count} questions. Then we talk about that reflection.`)
  // A value a hands-on puzzle typed in; it belongs to one question only (q = question index).
  const [filled, setFilled] = useState<{ value: string; n: number; q: number } | undefined>()

  // The exit-code digit is hidden in one of the room's objects. The room is
  // only cleared once the player has answered every question AND found it.
  const digitSpot = level.hotspots.find((h) => h.kind === 'digit')
  const excuseSpot = level.hotspots.find((h) => h.kind === 'excuse')
  const foundDigit = !!digitSpot && state.found.includes(digitSpot.id)
  // After finding the digit the player may keep looking around for the excuse note.
  const [lookMore, setLookMore] = useState(false)
  const searching = done && !alreadyCleared && !isCafe && !lesson && (!foundDigit || lookMore)

  const question = questions[Math.min(index, questions.length - 1)]

  const say = (line: string) => {
    if (isCafe) {
      setCafeLine(line)
      return
    }
    window.clearTimeout(peekTimer.current)
    if (!(Math.random() < 0.4 && playVoice('taunts'))) sfx.kevin()
    setPeek({ line, key: Date.now() })
    peekTimer.current = window.setTimeout(() => setPeek(null), 2800)
  }

  const handleCorrect = (given: string) => {
    setBurst((b) => b + 1)
    setLesson({ q: question, given, n: index + 1 })
    dispatch({ type: 'correct' })
    if (isCafe) setCafeLine(['Hmph.', 'Lucky guess.', 'Fine. Next.', 'Not bad…', 'Hm.'][index] ?? 'Hm.')
  }

  const handleWrong = (reaction?: string) => {
    // A specific comeback for this exact wrong answer always gets said.
    if (reaction) return say(reaction)
    // Otherwise threat goes up in the reducer; Mr. Kevin shows up once he's close enough
    const nextBand = threatBand(state.threat + 18)
    const house = houseName(state.house)
    const pool = house ? [...kevinTaunts, ...houseTaunts(house)] : kevinTaunts
    if (isCafe || nextBand >= 1) say(pool[Math.floor(Math.random() * pool.length)])
  }

  return (
    <div className="relative min-h-dvh">
      <RoomScene id={level.id} />
      <div className="relative z-10 flex min-h-dvh flex-col">
        <Hud
          left={
            !isCafe || alreadyCleared ? (
              <button type="button" className="btn-game ghost !min-h-[44px] !px-3 !py-1 text-sm" onClick={() => dispatch({ type: 'goMap' })}>
                <ArrowLeft size={18} aria-hidden /> <span className="hidden sm:inline">Hallway</span>
              </button>
            ) : null
          }
        />

        {searching ? (
          <LookAround
            room={level.id}
            hotspots={level.hotspots}
            found={state.found}
            onFind={(h) => dispatch({ type: 'search', id: h.id })}
            onLeave={foundDigit ? () => dispatch({ type: 'clearRoom' }) : undefined}
          />
        ) : (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-5 sm:px-6">
          {/* Room title + question pips */}
          {/* The room's door sign (like the ones on the map), and how far along you are */}
          <div className={`relative z-20 mx-auto mb-6 flex w-full flex-wrap items-end justify-between gap-x-3 gap-y-8 ${isCafe ? 'max-w-6xl' : 'max-w-3xl'}`}>
            <div className="relative">
              <h1 className="rounded-md border-2 border-black/40 bg-[#1f3f8f] px-4 py-2 font-display text-2xl leading-none text-white shadow-[0_4px_0_rgb(0_0_0/0.35)] sm:text-3xl">
                {level.name}
                {level.roomNumber && <span className="ml-2 text-lg text-white/70">{level.roomNumber}</span>}
              </h1>
              <p className="absolute -bottom-5 left-3 rotate-[-3deg] bg-paper px-2 font-hand text-lg leading-tight text-paper-ink shadow">{level.subject}</p>
            </div>
            <QuestionPips total={questions.length} current={index} difficulties={questions.map((q) => q.difficulty)} />
          </div>

          {done ? (
            // Before the room is marked cleared, only the "Room cleared" dialog shows,
            // so there is exactly one way out and the digit is always saved.
            alreadyCleared ? (
              <RoomDone levelName={level.name} lessons={questions.map((q) => q.lesson)} onBack={() => dispatch({ type: 'goMap' })} />
            ) : null
          ) : (
            <div className={`mx-auto grid w-full items-start gap-6 lg:gap-8 ${isCafe ? 'max-w-6xl lg:grid-cols-[1fr_minmax(0,20rem)]' : 'max-w-3xl'}`}>
              <AnimatePresence mode="wait">
                <motion.section
                  key={index}
                  aria-labelledby="q-text"
                  initial={{ opacity: 0, x: -30, rotate: -1 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  exit={{ opacity: 0, x: 30, transition: { duration: 0.15 } }}
                  transition={springs.gentle}
                >
                  <Surface kind={level.surface}>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="font-display text-sm opacity-75">
                        Question {index + 1} of {questions.length}
                      </span>
                      <span className="rounded-full border-2 border-current px-2.5 py-0.5 text-xs font-extrabold opacity-80">{question.difficulty}</span>
                    </div>
                    <h2 id="q-text" className={`text-[1.45rem] font-bold leading-snug sm:text-[1.7rem] ${level.surface === 'whiteboard' || level.surface === 'parchment' || level.surface === 'book' ? 'font-hand text-[1.8rem] font-normal sm:text-[2.1rem]' : ''}`}>
                      {question.mirror ? (
                        <>
                          <span className="mirror-text" aria-hidden>{question.q}</span>
                          <span className="sr-only">Mirror writing. {question.q}</span>
                        </>
                      ) : (
                        question.q
                      )}
                    </h2>
                    {question.mirror && <p className="mt-3 font-hand text-xl opacity-70">Hmm… the writing is backwards.</p>}
                    {question.visual && <QuestionVisual visual={question.visual} />}
                    {question.interactive && (
                      <InteractivePuzzle puzzle={question.interactive} questionText={question.q} onFill={(value) => setFilled((f) => ({ value, n: (f?.n ?? 0) + 1, q: index }))} />
                    )}
                    <AnswerCard
                      surface={level.surface}
                      key={`${level.id}-${index}`}
                      question={question}
                      onCorrect={handleCorrect}
                      onWrong={(reaction) => {
                        dispatch({ type: 'wrong' })
                        handleWrong(reaction)
                      }}
                      onHint={(n) => {
                        dispatch({ type: 'hint' })
                        if (n === 1) say(school.lines.hint)
                      }}
                      onSay={say}
                      filled={filled?.q === index ? filled : undefined}
                      />
                  </Surface>
                </motion.section>
              </AnimatePresence>

              {isCafe && (
                <div className="order-first flex flex-col gap-5 lg:order-last lg:pt-10">
                  <CafeKevin line={cafeLine} />
                </div>
              )}
            </div>
          )}
        </main>
        )}
      </div>

      <SuccessBurst trigger={burst} />
      {!isCafe && <KevinPeek line={peek?.line ?? null} visibleKey={peek?.key ?? 0} />}

      <AnimatePresence>
        {showIntro && (
          <Dialog key="intro" labelledBy="intro-title" onClose={() => setShowIntro(false)} className="max-w-lg">
            <div className="paper relative p-6 pt-8">
              <span className="tape" aria-hidden />
              <h2 id="intro-title" className="font-display text-2xl">{level.name}</h2>
              <p className="mt-3 font-hand text-2xl leading-snug">{level.intro}</p>
              <p className="mt-3 rounded-lg bg-paper-ink/5 px-3 py-2 font-semibold">
                <span className="font-display text-sm">Mr. Kevin:</span> “{roomStartLines[level.id] ?? school.lines.levelStart}”
              </p>
              {/* the full rules only in the first room; after that you know them */}
              {state.cleared.length === 0 && (
                <p className="mt-3 font-semibold">{count} questions, from easy to 11th grade. Stuck? Each question has three hints (a hint costs 2 points of your final grade, a wrong answer 3). The exit-code digit is hidden somewhere in this room. Answer them all, then look around and find it.</p>
              )}
              <button type="button" data-autofocus className="btn-game mt-5" onClick={() => setShowIntro(false)}>
                Start
              </button>
            </div>
          </Dialog>
        )}

        {lesson && (
          <LessonDialog
            key={`lesson-${lesson.n}`}
            lesson={lesson}
            last={lesson.n === questions.length}
            onNext={() => setLesson(null)}
          />
        )}

        {!lesson && done && !alreadyCleared && !lookMore && (isCafe || foundDigit) && (
          <RoomClearedDialog
            key="cleared"
            digit={level.digit}
            foundText={digitSpot?.text}
            outro={level.outro}
            isCafe={isCafe}
            excuseLeft={!!excuseSpot && !state.found.includes(excuseSpot.id)}
            onKeepLooking={() => setLookMore(true)}
            onContinue={() => dispatch({ type: 'clearRoom' })}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function QuestionPips({ total, current, difficulties }: { total: number; current: number; difficulties: string[] }) {
  return (
    <div className="flex flex-col items-end gap-1 rounded-xl bg-ink/85 px-3 py-2 shadow-lg">
    <p className="text-[11px] font-bold uppercase tracking-wide text-mist">Each question is harder: up to 11th-grade level</p>
    <ol className="flex gap-1.5" aria-label={`Question ${Math.min(current + 1, total)} of ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const state = i < current ? 'done' : i === current ? 'now' : 'todo'
        return (
          <li key={i} className="flex flex-col items-center gap-1" title={difficulties[i]}>
            {/* no layout animation here: it blocked leaving the room after the page's content changed */}
            <motion.span
              className={`grid h-9 w-9 place-items-center rounded-lg border-2 font-display text-sm ${
                state === 'done' ? 'border-[#3f9a5d] bg-mint text-[#0f2d1a]' : state === 'now' ? 'border-amber bg-amber/20 text-amber' : 'border-white/20 text-white/40'
              }`}
            >
              {state === 'done' ? <Check size={18} strokeWidth={3} aria-hidden /> : i + 1}
            </motion.span>
            <span className="w-12 text-center text-[11px] font-bold leading-tight text-mist">{difficulties[i]}</span>
          </li>
        )
      })}
    </ol>
    </div>
  )
}

function CafeKevin({ line }: { line: string }) {
  return (
    <div className="flex items-end gap-2">
      <MrKevin className="h-40 shrink-0 sm:h-48" title="Mr. Kevin, blocking the exit" />
      <AnimatePresence mode="wait">
        <motion.p
          key={line}
          role="status"
          className="mb-10 rounded-2xl border-[3px] border-paper-ink bg-paper px-4 py-2 font-hand text-xl text-paper-ink shadow-lg"
          initial={{ scale: 0.6, opacity: 0, originX: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={springs.bouncy}
        >
          <span className="sr-only">Mr. Kevin says: </span>
          {line}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

function LessonDialog({ lesson, last, onNext }: { lesson: { q: Question; given: string; n: number }; last: boolean; onNext: () => void }) {
  return (
    <Dialog labelledBy="lesson-title" onClose={onNext} className="max-w-lg">
      <div className="paper relative p-6 pt-8">
        <span className="tape" aria-hidden />
        <motion.div
          className="absolute -right-3 -top-5 rotate-12 rounded-lg border-4 border-[#3f9a5d] bg-mint px-3 py-1 font-display text-xl text-[#0f2d1a] shadow-lg"
          initial={{ scale: 2.2, opacity: 0, rotate: 30 }}
          animate={{ scale: 1, opacity: 1, rotate: 12 }}
          transition={{ ...springs.snappy, delay: 0.1 }}
          aria-hidden
        >
          Correct!
        </motion.div>
        <p className="font-hand text-xl text-[#1f6b3b]">Your answer: {lesson.given}</p>
        <h2 id="lesson-title" className="mt-1 flex items-center gap-2 font-display text-2xl">
          <Sparkles size={22} aria-hidden className="text-amber-deep" /> Lesson card
        </h2>
        <p className="mt-3 text-lg font-semibold leading-relaxed">{lesson.q.lesson}</p>
        <button type="button" data-autofocus className="btn-game mint mt-6" onClick={onNext}>
          {last ? 'Finish the room' : 'Next question'}
        </button>
        <p className="mt-2 text-sm opacity-70">Press Enter to go on.</p>
      </div>
    </Dialog>
  )
}

function RoomClearedDialog({
  digit,
  foundText,
  outro,
  isCafe,
  excuseLeft,
  onKeepLooking,
  onContinue,
}: {
  digit: number | null
  foundText?: string
  outro: string
  isCafe: boolean
  excuseLeft: boolean
  onKeepLooking: () => void
  onContinue: () => void
}) {
  useEffect(() => {
    if (digit !== null) sfx.digit()
    else sfx.fanfare()
  }, [digit])
  return (
    <Dialog labelledBy="cleared-title" className="max-w-md">
      <div className="paper relative p-6 pt-8 text-center">
        <span className="tape" aria-hidden />
        <h2 id="cleared-title" className="font-display text-3xl">{isCafe ? 'All answered!' : 'Room cleared!'}</h2>
        {digit !== null && (
          <>
            {foundText && <p className="mt-2 font-hand text-xl leading-snug">{foundText}</p>}
            <p className="mt-2 font-semibold">You found a digit of the exit code! It goes in your notebook.</p>
            <motion.div
              className="mx-auto mt-4 grid h-28 w-24 place-items-center rounded-xl border-4 border-paper-ink bg-amber font-display text-7xl text-paper-ink shadow-[0_8px_0_#b77d1c]"
              initial={{ rotateY: 180, scale: 0.5 }}
              animate={{ rotateY: 0, scale: 1 }}
              transition={{ ...springs.bouncy, delay: 0.2 }}
              aria-label={`Exit code digit ${digit}`}
            >
              {digit}
            </motion.div>
          </>
        )}
        {!isCafe && <p className="mt-4 font-semibold">Mr. Kevin, from somewhere down the corridor: “{school.lines.levelCleared}”</p>}
        <p className="mt-4 font-hand text-2xl leading-snug">{outro}</p>
        {excuseLeft && !isCafe && (
          <p className="mt-3 text-sm font-semibold">There's still an excuse note hidden somewhere in this room.</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
        {excuseLeft && !isCafe && (
          <button type="button" className="btn-game ghost" onClick={onKeepLooking}>
            Keep looking around
          </button>
        )}
        <button type="button" data-autofocus className="btn-game" onClick={onContinue}>
          {isCafe ? (
            <>
              <KeyRound size={18} aria-hidden /> Go to the exit keypad
            </>
          ) : (
            'Back to the hallway'
          )}
        </button>
        </div>
      </div>
    </Dialog>
  )
}

function RoomDone({ levelName, lessons, onBack }: { levelName: string; lessons: string[]; onBack: () => void }) {
  return (
    <section className="paper relative mx-auto max-w-2xl p-6 pt-8">
      <span className="tape" aria-hidden />
      <h2 className="font-display text-2xl">{levelName}: cleared</h2>
      <p className="mt-1 font-semibold">Here is what you learned in this room.</p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 font-semibold">
        {lessons.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ol>
      <button type="button" className="btn-game mt-6" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden /> Back to the hallway
      </button>
    </section>
  )
}

/** Chalk-dust stars that pop out on a correct answer. */
function SuccessBurst({ trigger }: { trigger: number }) {
  const bits = useMemo(
    () => Array.from({ length: 18 }, (_, i) => ({ a: (i / 18) * Math.PI * 2, d: 120 + ((i * 37) % 90), c: ['#ffc857', '#7ad89a', '#f3e9d2', '#bcd2ff'][i % 4] })),
    [],
  )
  return (
    <AnimatePresence>
      {trigger > 0 && (
        <motion.div key={trigger} aria-hidden className="pointer-events-none fixed left-1/2 top-1/2 z-[60]" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.6, duration: 0.4 }}>
          {bits.map((b, i) => (
            <motion.span
              key={i}
              className="absolute h-3 w-3 rounded-sm"
              style={{ background: b.c }}
              initial={{ x: 0, y: 0, scale: 0, rotate: 0 }}
              animate={{ x: Math.cos(b.a) * b.d, y: Math.sin(b.a) * b.d, scale: 1, rotate: 180 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
