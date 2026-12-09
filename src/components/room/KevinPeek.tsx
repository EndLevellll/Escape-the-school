/* Mr. Kevin sliding in from the edge of the screen after a wrong answer,
   with a speech bubble. Funny, not scary. */
import { AnimatePresence, motion } from 'motion/react'
import { MrKevin } from '../characters/MrKevin'
import { springs } from '../../game/motion'

export function KevinPeek({ line, visibleKey }: { line: string | null; visibleKey: number }) {
  return (
    <AnimatePresence>
      {line && (
        <motion.div
          key={visibleKey}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-0 right-0 z-40 flex items-end"
          initial={{ x: '110%', rotate: 8 }}
          animate={{ x: '0%', rotate: 0 }}
          exit={{ x: '110%', rotate: 8, transition: { duration: 0.25 } }}
          transition={springs.bouncy}
        >
          <motion.p
            className="mb-[18vh] mr-[-1rem] max-w-[14rem] rounded-2xl border-[3px] border-paper-ink bg-paper px-4 py-2 font-hand text-xl text-paper-ink shadow-lg"
            initial={{ scale: 0, originX: 1, originY: 1 }}
            animate={{ scale: 1 }}
            transition={{ ...springs.bouncy, delay: 0.2 }}
          >
            <span className="sr-only">Mr. Kevin says: </span>
            {line}
          </motion.p>
          <MrKevin className="h-[34vh] max-h-80 min-h-40 drop-shadow-[0_0_30px_rgb(0_0_0/0.8)]" title="Mr. Kevin peeking in" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
