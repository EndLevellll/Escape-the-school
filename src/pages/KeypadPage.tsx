/* The exit door keypad. Mr. Kevin points at it; the player types the
   five digits collected from the rooms (4-7-2-9-5). Physical keyboard works too. */
import { useEffect, useState } from 'react'
import { motion, useAnimationControls } from 'motion/react'
import { Delete, DoorOpen } from 'lucide-react'
import { EXIT_CODE } from '../data/levels'
import { Hud, CodeNotebook } from '../components/hud/Hud'
import { RoomScene } from '../components/room/RoomScene'
import { MrKevin } from '../components/characters/MrKevin'
import { useGame } from '../game/state'
import { sfx } from '../game/audio'
import { springs } from '../game/motion'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'] as const

export function KeypadPage() {
  const { dispatch } = useGame()
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<'idle' | 'wrong' | 'right'>('idle')
  const [line, setLine] = useState('Well? You collected the digits. Enter the code.')
  const panel = useAnimationControls()

  const press = (k: (typeof KEYS)[number]) => {
    if (status === 'right') return
    if (k === 'del') {
      sfx.key()
      setCode((c) => c.slice(0, -1))
      setStatus('idle')
      return
    }
    if (k === 'ok') {
      check()
      return
    }
    sfx.key()
    setStatus('idle')
    setCode((c) => (c.length >= 5 ? c : c + k))
  }

  const check = () => {
    if (code.length < 5) {
      setLine('Five digits. One from each room.')
      return
    }
    if (code === EXIT_CODE) {
      setStatus('right')
      setLine('…No. No, no, no.')
      sfx.unlock()
      window.setTimeout(() => dispatch({ type: 'toYard' }), 1400)
    } else {
      setStatus('wrong')
      setLine('Wrong code. Check the digits in your notebook, in room order.')
      sfx.wrong()
      dispatch({ type: 'wrongCode' })
      void panel.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.4 } })
      window.setTimeout(() => setCode(''), 500)
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('[role="dialog"]')) return
      if (/^[0-9]$/.test(e.key)) press(e.key as (typeof KEYS)[number])
      else if (e.key === 'Backspace') press('del')
      else if (e.key === 'Enter') {
        // Enter means "Open the door", even after clicking a keypad button
        // (otherwise the browser would press that focused button again).
        const el = document.activeElement as HTMLElement | null
        if (el?.tagName === 'BUTTON' && !el.closest('[data-keypad]')) return
        e.preventDefault()
        press('ok')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="relative min-h-dvh">
      <RoomScene id="cafeteria" />
      <div className="relative z-10 flex min-h-dvh flex-col">
        <Hud />
        <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-4 py-6 md:grid-cols-2">
          <div className="flex flex-col items-center gap-4 md:items-start">
            <h1 className="font-display text-3xl sm:text-4xl">The exit door</h1>
            <CodeNotebook size="lg" />
            <div className="flex items-end gap-2">
              <MrKevin className="h-44 shrink-0 sm:h-56" mood={status === 'right' ? 'shock' : 'stern'} title="Mr. Kevin, pointing at the keypad" />
              <motion.p
                key={line}
                role="status"
                className="mb-12 rounded-2xl border-[3px] border-paper-ink bg-paper px-4 py-2 font-hand text-xl text-paper-ink shadow-lg"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={springs.bouncy}
              >
                <span className="sr-only">Mr. Kevin says: </span>
                {line}
              </motion.p>
            </div>
          </div>

          {/* The keypad, mounted on the door */}
          <motion.section
            animate={panel}
            aria-label="Exit door keypad"
            className="mx-auto w-full max-w-xs rounded-2xl border-4 border-[#2a1a10] bg-gradient-to-b from-[#7a5539] to-[#5c3f2c] p-4 shadow-[0_20px_50px_rgb(0_0_0/0.6)]"
          >
            <div className="mb-3 flex items-center justify-center gap-2 font-display text-alarm">
              <span className="rounded bg-[#3a0d07] px-3 py-1 text-[#ffb59f] [text-shadow:0_0_10px_#ff7a5a]">Exit</span>
            </div>
            <div className="rounded-xl border-4 border-[#4a525c] bg-gradient-to-b from-[#9aa3ad] to-[#6f7983] p-3">
              <output
                aria-live="polite"
                aria-label={`Code entered: ${code.split('').join(' ') || 'nothing yet'}`}
                className={`tabular mb-3 flex h-16 items-center justify-center gap-2 rounded-lg border-2 border-black/60 font-display text-4xl shadow-inner ${
                  status === 'wrong' ? 'bg-[#3a0d07] text-[#ff9a7a]' : status === 'right' ? 'bg-[#0f3a1f] text-mint' : 'bg-[#0f2a1a] text-[#c8ffc0]'
                }`}
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} className="w-7 text-center">{code[i] ?? '·'}</span>
                ))}
              </output>
              <div className="grid grid-cols-3 gap-2" data-keypad>
                {KEYS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => press(k)}
                    aria-label={k === 'del' ? 'Delete last digit' : k === 'ok' ? 'Open the door' : k}
                    className={`grid h-14 place-items-center rounded-lg border-2 border-black/50 font-display text-2xl shadow-[0_4px_0_rgb(0_0_0/0.45)] transition-[transform,box-shadow] duration-100 active:translate-y-1 active:shadow-none ${
                      k === 'ok' ? 'bg-mint text-[#0f2d1a]' : k === 'del' ? 'bg-[#e0c9a6] text-paper-ink' : 'bg-[#eef1f5] text-paper-ink'
                    }`}
                  >
                    {k === 'del' ? <Delete aria-hidden /> : k === 'ok' ? <DoorOpen aria-hidden /> : k}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-3 text-center text-sm font-semibold text-paper">You can also type on your keyboard.</p>
          </motion.section>
        </main>
      </div>
    </div>
  )
}
