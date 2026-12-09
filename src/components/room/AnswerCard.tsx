/* The answer card: input, check button, feedback, and the three-step
   hint ladder (idea → example → almost the answer). */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { ArrowRight, Lightbulb } from 'lucide-react'
import type { Question } from '../../game/types'
import { isCorrect, wrongMessage } from '../../game/answers'
import { sfx } from '../../game/audio'
import { springs } from '../../game/motion'
import { school } from '../../data/school'

const HINT_NAMES = ['The idea', 'An example', 'Almost the answer']

interface Props {
  question: Question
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

export function AnswerCard({ question, onCorrect, onWrong, onHint, onSay, filled }: Props) {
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
    <div className="paper relative p-5 pt-6 sm:p-6">
      <span className="tape" aria-hidden />
      <form onSubmit={submit} noValidate>
        <label htmlFor={`${id}-a`} className="font-display text-lg">
          Your answer
        </label>
        <motion.div animate={shake} className="mt-2 flex flex-col gap-3 sm:flex-row">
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
            className={`min-h-[52px] w-full min-w-0 flex-1 rounded-xl border-[3px] bg-white px-4 font-hand text-2xl text-paper-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-paper-ink/40 focus:border-amber-deep focus:shadow-[0_0_0_4px_rgb(255_200_87/0.45)] ${
              feedback && attempts > 0 ? 'border-alarm' : 'border-paper-ink'
            }`}
            placeholder="Type it here…"
          />
          <button type="submit" className="btn-game shrink-0">
            Check <ArrowRight size={18} aria-hidden />
          </button>
        </motion.div>
        <div aria-live="polite" className="min-h-[1.75rem]">
          <AnimatePresence mode="wait">
            {feedback && (
              <motion.p
                key={feedback + attempts}
                id={`${id}-fb`}
                className="mt-2 font-bold text-[#a8341a]"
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

      {/* Hint ladder */}
      <div className="mt-3 border-t-2 border-dashed border-paper-ink/20 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="mr-1 flex items-center gap-1.5 font-display text-base">
            <Lightbulb size={18} aria-hidden /> Hints
          </h3>
          {HINT_NAMES.map((name, i) => {
            const shown = i < hints
            const next = i === hints
            return (
              <button
                key={name}
                type="button"
                disabled={!next}
                onClick={revealHint}
                aria-label={`Hint ${i + 1}: ${name}${shown ? ' (shown below)' : next ? '' : ' (open the previous hint first)'}`}
                className={`relative min-h-[40px] rounded-lg border-2 px-3 text-sm font-extrabold transition-[background-color,transform,border-color] duration-150 active:scale-95 ${
                  shown
                    ? 'border-[#3f9a5d] bg-mint/50 text-[#1f4f2f]'
                    : next
                      ? `border-paper-ink bg-amber text-paper-ink hover:bg-[#ffd47a] ${nudge ? 'pulse-ring' : ''}`
                      : 'cursor-not-allowed border-paper-ink/30 text-paper-ink/65'
                }`}
              >
                {i + 1}. {name}
              </button>
            )
          })}
        </div>
        <AnimatePresence>
          {nudge && (
            <motion.p
              key="nudge"
              className="mt-2 font-hand text-xl text-[#a8341a]"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              Stuck? Open the next hint. Mr. Kevin can hear you guessing.
            </motion.p>
          )}
        </AnimatePresence>
        <ol className="mt-3 space-y-2">
          <AnimatePresence initial={false}>
            {question.hints.slice(0, hints).map((h, i) => (
              <motion.li
                key={i}
                className="rounded-md border-l-4 border-amber-deep bg-[#fff6d6] px-3 py-2 font-semibold"
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={springs.gentle}
              >
                <span className="mr-1 font-display text-xs text-[#8a5a00]">{i + 1}</span> {h}
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </div>
  )
}
