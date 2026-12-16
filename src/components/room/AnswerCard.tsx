/* The answer part of a question, drawn in the room's own medium so it sits
   on the same object as the question: blue marker on the whiteboard, ink on
   the scroll, pencil in the book, the lab lock's screen, a C:\ prompt in the
   ICT room, writing on the cafeteria mirror. The three hints are sticky notes
   stuck on the object; each one unfolds when you open it. */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { ArrowRight, CornerDownLeft, Lightbulb } from 'lucide-react'
import type { Question, Surface } from '../../game/types'
import { isCorrect, wrongMessage } from '../../game/answers'
import { sfx } from '../../game/audio'
import { springs } from '../../game/motion'
import { school } from '../../data/school'

const HINT_NAMES = ['The idea', 'An example', 'Almost the answer']

interface Look {
  label: string
  labelClass: string
  field: string
  button: string
  buttonIcon: 'arrow' | 'enter' | 'none'
  error: string
  rule: string
}

/** How the answer looks on each room's object. */
const LOOKS: Record<Surface, Look> = {
  whiteboard: {
    label: 'Answer:',
    labelClass: 'font-hand text-3xl text-[#1e3a8a]',
    field: 'border-0 border-b-[3px] border-dashed border-[#1e3a8a]/45 bg-transparent font-hand text-3xl text-[#1e3a8a] placeholder:text-[#1e3a8a]/35 focus:border-solid focus:border-[#1e3a8a]',
    // a red whiteboard marker with its cap on
    button: 'rounded-l-md rounded-r-[999px] border-2 border-[#7d1f14] bg-[#c8402e] pl-4 pr-6 text-white shadow-[inset_-14px_0_0_#9b2b1f,0_4px_0_#7d1f14] hover:bg-[#d4513e]',
    buttonIcon: 'none',
    error: 'text-[#b3261e]',
    rule: 'border-[#1e3a8a]/20',
  },
  parchment: {
    label: 'Your answer:',
    labelClass: 'font-hand text-2xl text-[#5a3414]',
    field: 'border-0 border-b-2 border-[#5a3414]/50 bg-transparent font-hand text-3xl text-[#3f2510] placeholder:text-[#3f2510]/35 focus:border-[#3f2510]',
    // a red wax seal
    button: 'aspect-square rounded-full border-4 border-double border-[#f1dfb4]/60 bg-[radial-gradient(circle_at_35%_30%,#c0392b,#7b1414)] px-3 text-[#f8e7c2] shadow-[0_4px_0_#5c0f0f,0_6px_14px_rgb(0_0_0/0.35)] hover:brightness-110',
    buttonIcon: 'none',
    error: 'text-[#8f1d12]',
    rule: 'border-[#5a3414]/25',
  },
  book: {
    label: 'Write it in the margin:',
    labelClass: 'font-hand text-2xl text-[#4b4b4b]',
    field: 'border-0 border-b-2 border-[#8a8a8a] bg-transparent font-hand text-3xl text-[#3a3a3a] placeholder:text-[#3a3a3a]/35 focus:border-[#3a3a3a]',
    // a red ribbon bookmark with a notched end
    button: 'rounded-none border-0 bg-[#8e2a2a] pl-4 pr-7 text-[#f7efdc] shadow-[0_4px_0_#5e1b1b] [clip-path:polygon(0_0,100%_0,calc(100%-14px)_50%,100%_100%,0_100%)] hover:bg-[#a43232]',
    buttonIcon: 'none',
    error: 'text-[#9b1c1c]',
    rule: 'border-[#6b2b2b]/20',
  },
  lockpanel: {
    label: 'ENTER CODE',
    labelClass: 'font-mono text-sm tracking-[0.3em] text-[#c8ffc0]/80',
    field: 'rounded-md border-2 border-[#3d8a52] bg-black/50 font-mono text-2xl uppercase tracking-widest text-[#c8ffc0] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#c8ffc0]/35 focus:border-[#8dffa5] focus:shadow-[0_0_14px_rgb(120_255_150/0.35)]',
    // a chunky keypad key
    button: 'rounded-md border-2 border-[#11161b] bg-gradient-to-b from-[#3a424c] to-[#232930] px-5 font-mono uppercase tracking-wider text-[#c8ffc0] shadow-[0_5px_0_#11161b] hover:from-[#46505b]',
    buttonIcon: 'enter',
    error: 'text-[#ff9b8a]',
    rule: 'border-[#c8ffc0]/20',
  },
  terminal: {
    label: 'C:\\ICT> answer',
    labelClass: 'font-mono text-lg text-[#9dffb5]',
    field: 'border-0 border-b-2 border-[#9dffb5]/30 bg-transparent font-mono text-2xl text-[#d6ffe0] caret-[#9dffb5] placeholder:text-[#9dffb5]/30 focus:border-[#9dffb5]',
    button: 'rounded-sm border-2 border-[#9dffb5] bg-transparent px-4 font-mono text-[#9dffb5] hover:bg-[#9dffb5] hover:text-[#04140a]',
    buttonIcon: 'enter',
    error: 'text-[#ff9b8a]',
    rule: 'border-[#9dffb5]/20',
  },
  mirror: {
    label: 'Answer it on the mirror:',
    labelClass: 'font-hand text-2xl text-paper-ink/80',
    field: 'border-0 border-b-2 border-paper-ink/40 bg-transparent font-hand text-3xl text-paper-ink placeholder:text-paper-ink/35 focus:border-paper-ink',
    button: 'btn-game',
    buttonIcon: 'arrow',
    error: 'text-[#a8341a]',
    rule: 'border-paper-ink/20',
  },
}

interface Props {
  question: Question
  surface: Surface
  onCorrect: (given: string) => void
  /** reaction: Mr. Kevin's comeback for this exact wrong answer, if there is one. */
  onWrong: (reaction?: string) => void
  /** n = how many hints are now open on this question. */
  onHint: (n: number) => void
  /** Mr. Kevin says something without it counting as a wrong answer. */
  onSay?: (line: string) => void
  /** A value put in by a hands-on puzzle (bulbs, dials…). */
  filled?: { value: string; n: number }
}

export function AnswerCard({ question, surface, onCorrect, onWrong, onHint, onSay, filled }: Props) {
  const look = LOOKS[surface]
  const [value, setValue] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [hints, setHints] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const shake = useAnimationControls()
  const id = useId()
  const nudge = attempts >= 2 && hints < 3

  useEffect(() => {
    if (filled) setValue(filled.value)
  }, [filled])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!value.trim()) {
      setFeedback('Type an answer first.')
      input.current?.focus()
      return
    }
    // Typed in Russian/Kyrgyz? Mr. Kevin's favourite line, and it doesn't count as wrong.
    if (/[\u0400-\u04FF]/.test(value)) {
      setFeedback(`Mr. Kevin: "${school.lines.english}" Try again in English.`)
      sfx.locked()
      onSay?.(school.lines.english)
      input.current?.select()
      return
    }
    if (isCorrect(value, question.answers)) {
      sfx.correct()
      setFeedback(null)
      onCorrect(value.trim())
      return
    }
    const n = attempts + 1
    setAttempts(n)
    const reaction = question.reactions?.find((r) => isCorrect(value, r.match))
    setFeedback(reaction ? `Not quite. ${reaction.line}` : wrongMessage(value, question.answers, n))
    sfx.wrong()
    void shake.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.4 } })
    onWrong(reaction?.line ?? (n === 1 ? school.lines.wrong : n === 3 ? school.lines.tooManyWrong : undefined))
    input.current?.select()
  }

  const revealHint = () => {
    if (hints >= 3) return
    sfx.hint()
    setHints(hints + 1)
    onHint(hints + 1)
  }

  return (
    <div className={`mt-6 border-t-2 border-dashed pt-5 ${look.rule}`}>
      <form onSubmit={submit} noValidate>
        <label htmlFor={`${id}-a`} className={`block ${look.labelClass}`}>
          {look.label}
        </label>
        {question.wordBank && (
          // Choose from these words: it tests understanding, not spelling.
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Word bank: choose one">
            {question.wordBank.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={value.trim().toLowerCase() === w.toLowerCase()}
                onClick={() => {
                  sfx.key()
                  setValue(w)
                  setFeedback(null)
                }}
                className={`min-h-[40px] rounded-full border-2 px-3 font-semibold transition-[background-color,border-color,transform] duration-150 active:scale-95 ${
                  value.trim().toLowerCase() === w.toLowerCase() ? 'border-[#7c2128] bg-[#7c2128] text-white' : 'border-current/40 bg-current/5 hover:border-current/80'
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        )}
        <motion.div animate={shake} className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end">
          <input
            ref={input}
            id={`${id}-a`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            data-return-focus
            aria-describedby={feedback ? `${id}-fb` : undefined}
            aria-invalid={feedback && attempts > 0 ? true : undefined}
            className={`min-h-[52px] w-full min-w-0 flex-1 px-2 outline-none transition-[border-color,box-shadow] duration-150 ${look.field}`}
            placeholder="Type it here…"
          />
          <button
            type="submit"
            className={`inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 self-start font-display text-lg transition-[transform,filter,background-color] duration-150 active:translate-y-[3px] active:scale-[0.98] sm:self-auto ${look.button}`}
          >
            Check
            {look.buttonIcon === 'arrow' && <ArrowRight size={18} aria-hidden />}
            {look.buttonIcon === 'enter' && <CornerDownLeft size={18} aria-hidden />}
          </button>
        </motion.div>
        <div aria-live="polite" className="min-h-[1.75rem]">
          <AnimatePresence mode="wait">
            {feedback && (
              <motion.p
                key={feedback + attempts}
                id={`${id}-fb`}
                className={`mt-2 font-bold ${look.error}`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
              >
                {feedback}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </form>

      {/* Hints: three sticky notes, folded shut until you open them */}
      <div className="mt-3">
        <h3 className="sr-only">Hints</h3>
        <p className="mb-2 text-xs font-bold opacity-70">Hints: −2 points each on your final grade. A wrong guess: −3.</p>
        <ol className="grid gap-3 sm:grid-cols-3">
          {HINT_NAMES.map((name, i) => {
            const shown = i < hints
            const next = i === hints
            const tilt = ['-rotate-2', 'rotate-1', '-rotate-1'][i]
            return (
              <li key={name} className={`relative ${tilt} ${shown ? '' : 'drop-shadow-[0_5px_5px_rgb(0_0_0/0.3)]'}`}>
                <AnimatePresence mode="wait" initial={false}>
                  {shown ? (
                    <motion.div
                      key="open"
                      className="sticky-note h-full px-3 pb-3 pt-4 text-paper-ink"
                      initial={{ rotateX: -80, opacity: 0 }}
                      animate={{ rotateX: 0, opacity: 1 }}
                      transition={springs.gentle}
                      style={{ transformOrigin: 'top center' }}
                    >
                      <p className="font-display text-xs uppercase tracking-wide text-[#7a5a00]">
                        Hint {i + 1} · {name}
                      </p>
                      <p className="mt-1 font-hand text-xl leading-snug">{question.hints[i]}</p>
                    </motion.div>
                  ) : (
                    <motion.button
                      key="shut"
                      type="button"
                      disabled={!next}
                      onClick={revealHint}
                      aria-label={`Hint ${i + 1}: ${name}${next ? '' : ' (open the previous hint first)'}`}
                      className={`sticky-note folded flex min-h-[52px] w-full items-center gap-2 px-3 py-2 text-left text-paper-ink transition-[transform,filter] duration-150 ${
                        next ? `hover:-translate-y-0.5 hover:rotate-0 active:scale-[0.97] ${nudge ? 'pulse-ring' : ''}` : 'cursor-not-allowed opacity-55 saturate-50'
                      }`}
                      exit={{ rotateX: 80, opacity: 0, transition: { duration: 0.15 } }}
                      style={{ transformOrigin: 'top center' }}
                    >
                      <Lightbulb size={16} aria-hidden className="shrink-0" />
                      <span className="font-display text-sm">
                        Hint {i + 1}
                        <span className="block font-hand text-lg leading-none">{name}</span>
                      </span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ol>
        <AnimatePresence>
          {nudge && (
            <motion.p
              key="nudge"
              className={`mt-3 font-hand text-xl ${look.error}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              Stuck? Peel off the next sticky note. Mr. Kevin can hear you guessing.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
