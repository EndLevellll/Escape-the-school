/* The escape: the doors burst open into daylight, the student runs out,
   Mr. Kevin chases, skids to a stop at the door, and gives up. */
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { FileText } from 'lucide-react'
import { Student } from '../components/characters/Student'
import { MrKevin } from '../components/characters/MrKevin'
import { story } from '../data/story'
import { useGame } from '../game/state'
import { sfx } from '../game/audio'
import { springs } from '../game/motion'
import { playVoice } from '../game/voice'

export function EscapePage() {
  const { state, dispatch } = useGame()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    sfx.bell()
    window.setTimeout(sfx.fanfare, 900)
    const v = window.setTimeout(() => playVoice('escape'), 2600)
    const t = window.setTimeout(() => setReady(true), 4200)
    return () => [v, t].forEach((id) => window.clearTimeout(id))
  }, [])

  return (
    <main className="relative min-h-dvh overflow-hidden" style={{ background: 'linear-gradient(#8fd3ff, #ffe7b0 70%, #9bd77f 70%)' }}>
      <h1 className="sr-only">You escaped!</h1>
      {/* sun + clouds */}
      <div aria-hidden className="absolute right-[12%] top-[10%] h-24 w-24 rounded-full bg-[#fff3b0] shadow-[0_0_80px_#fff3b0]" />
      {[15, 55].map((l, i) => (
        <motion.div key={l} aria-hidden className="absolute h-10 w-40 rounded-full bg-white/80" style={{ left: `${l}%`, top: `${14 + i * 8}%` }} animate={{ x: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity }} />
      ))}

      {/* the school wall with the open double doors */}
      <div className="absolute inset-y-0 left-0 w-[38%] bg-[#3a2230]">
        <div className="absolute bottom-[30%] right-0 h-[45%] w-[60%] bg-[#120c08]">
          <motion.div className="absolute inset-y-0 left-0 w-1/2 origin-left bg-[#6b4a35]" initial={{ rotateY: 0 }} animate={{ rotateY: -80 }} transition={springs.door} style={{ transformPerspective: 600 }} />
          <motion.div className="absolute inset-y-0 right-0 w-1/2 origin-right bg-[#6b4a35]" initial={{ rotateY: 0 }} animate={{ rotateY: 80 }} transition={springs.door} style={{ transformPerspective: 600 }} />
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 rounded bg-[#0f3a1f] px-3 py-1 font-display text-mint">Exit</div>
        </div>
      </div>

      {/* student sprints out */}
      <motion.div
        className="absolute bottom-[30%] h-[18%]"
        initial={{ left: '22%' }}
        animate={{ left: '110%' }}
        transition={{ duration: 3.2, ease: 'easeIn', delay: 0.4 }}
      >
        <Student house={state.house} walking className="h-full" />
      </motion.div>

      {/* Mr. Kevin chases, then stops at the door */}
      <motion.div
        className="absolute bottom-[30%] h-[30%]"
        initial={{ left: '-20%' }}
        animate={{ left: ['-20%', '30%', '28%'] }}
        transition={{ duration: 2.4, times: [0, 0.8, 1], delay: 1.1 }}
      >
        <MrKevin fullBody hat mood="shock" className="h-full" />
        <motion.p
          className="absolute -top-16 left-[70%] w-max max-w-[15rem] rounded-2xl border-[3px] border-paper-ink bg-paper px-4 py-2 font-hand text-xl text-paper-ink shadow-lg"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ ...springs.bouncy, delay: 3.6 }}
        >
          {story.escapeLine}
        </motion.p>
      </motion.div>

      <motion.div
        className="absolute inset-x-0 top-[8%] text-center"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ...springs.bouncy, delay: 1.6 }}
      >
        <p className="font-shade text-[clamp(2.5rem,9vw,6rem)] leading-none text-[#7a1d12] [text-shadow:0_4px_0_#fff3b0]">You escaped!</p>
      </motion.div>

      <div className="absolute inset-x-0 bottom-[8%] flex justify-center">
        <motion.button
          type="button"
          className="btn-game px-8 py-4 text-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={springs.gentle}
          onClick={() => dispatch({ type: 'showReport' })}
          disabled={!ready}
          aria-hidden={!ready}
          tabIndex={ready ? 0 : -1}
        >
          <FileText aria-hidden /> Read your Reflection Report
        </motion.button>
      </div>
    </main>
  )
}
