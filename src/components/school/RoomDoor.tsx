/* A classroom door on the school map: sign, window, and three states.
   locked  → padlock + chain, rattles when clicked
   open    → warm glow and a pulsing ring
   cleared → door swung open, green tick */
import { motion, useAnimationControls } from 'motion/react'
import { forwardRef, useImperativeHandle } from 'react'
import { BookOpen, Check, FlaskConical, Lock, Monitor, ScrollText, Sigma, Utensils, type LucideIcon } from 'lucide-react'
import type { Level, LevelId } from '../../game/types'
import { DOOR_X, FLOOR_Y } from '../../game/map'
import { springs } from '../../game/motion'

const ICONS: Record<LevelId, LucideIcon> = {
  math: Sigma,
  history: ScrollText,
  library: BookOpen,
  science: FlaskConical,
  computer: Monitor,
  cafeteria: Utensils,
}

/** What the player sees through the door's window. */
const WINDOW_TINT: Record<LevelId, string> = {
  math: '#2f5d50',
  history: '#7a5530',
  library: '#5b3a2a',
  science: '#3b7d6a',
  computer: '#1f4a7a',
  cafeteria: '#8a6a2a',
}

export type DoorState = 'locked' | 'open' | 'cleared'

export interface DoorHandle {
  rattle: () => void
  swing: () => Promise<void>
}

interface Props {
  level: Level
  state: DoorState
  onActivate: () => void
}

export const RoomDoor = forwardRef<DoorHandle, Props>(function RoomDoor({ level, state, onActivate }, ref) {
  const leaf = useAnimationControls()
  const leaf2 = useAnimationControls()
  const body = useAnimationControls()
  const Icon = ICONS[level.id]
  const wide = level.id === 'cafeteria'

  useImperativeHandle(ref, () => ({
    rattle: () => {
      void body.start({ x: [0, -5, 5, -4, 4, -2, 0], transition: { duration: 0.45 } })
    },
    swing: async () => {
      await Promise.all([leaf.start({ rotateY: -72, transition: springs.door }), leaf2.start({ rotateY: 72, transition: springs.door })])
    },
  }))

  const label =
    state === 'locked'
      ? `${level.name}, room ${level.roomNumber}. Locked.`
      : state === 'cleared'
        ? `${level.name}, room ${level.roomNumber}. Cleared. Enter again to review.`
        : `${level.name}, room ${level.roomNumber}. Unlocked. Enter.`

  return (
    <motion.button
      type="button"
      animate={body}
      onClick={onActivate}
      aria-label={label}
      className="group absolute flex -translate-x-1/2 -translate-y-full flex-col items-center outline-none"
      style={{
        left: `${DOOR_X[level.side]}%`,
        top: `${FLOOR_Y[level.floor]}%`,
        width: wide ? '15%' : '9.5%',
        height: '27%',
      }}
    >
      {/* Room sign */}
      <span
        className={`mb-[6%] flex w-max items-center justify-center gap-1 whitespace-nowrap rounded-md border-2 px-2 py-1 shadow-[0_3px_0_rgb(0_0_0/0.4)] ${
          state === 'locked' ? 'border-black/40 bg-[#24304f] text-white/80' : 'border-black/40 bg-chalk text-white'
        }`}
      >
        <Icon aria-hidden className="h-[1.1em] w-[1.1em] shrink-0" />
        <span className="font-display text-[clamp(9px,0.95vw,14px)] leading-none">
          {level.roomNumber === 'Lunch' ? 'Cafeteria' : `${level.roomNumber} ${level.name}`}
        </span>
      </span>

      {/* Door frame */}
      <span
        className={`relative block w-full flex-1 rounded-t-md border-[3px] border-[#2a1a10] bg-[#120c08] [perspective:400px] ${
          state === 'open' ? 'pulse-ring' : ''
        } group-focus-visible:outline group-focus-visible:outline-[3px] group-focus-visible:outline-offset-4 group-focus-visible:outline-amber`}
      >
        {/* light spilling from an unlocked room */}
        {state !== 'locked' && (
          <span
            aria-hidden
            className="absolute inset-0 rounded-t-sm"
            style={{ background: `radial-gradient(circle at 50% 70%, ${state === 'open' ? '#ffd98a' : '#a9f0c0'}, ${WINDOW_TINT[level.id]} 75%)` }}
          />
        )}

        {/* Door leaf(s) */}
        <motion.span
          animate={leaf}
          initial={{ rotateY: state === 'cleared' ? -60 : 0 }}
          className="absolute inset-0 origin-left rounded-t-sm border-r-2 border-black/30"
          style={{
            background: 'linear-gradient(90deg, #7a5539, #6b4a35 60%, #5c3f2c)',
            transformStyle: 'preserve-3d',
            width: wide ? '50%' : '100%',
          }}
        >
          <span
            className="absolute left-[18%] right-[18%] top-[10%] h-[30%] rounded-[2px] border-2 border-[#2a1a10]"
            style={{ background: state === 'locked' ? '#0d1022' : WINDOW_TINT[level.id], boxShadow: state === 'open' ? 'inset 0 0 12px #ffd98a' : undefined }}
          />
          <span className="absolute right-[12%] top-[55%] h-[6%] w-[10%] min-w-1 rounded-full bg-[#d4b25a]" />
        </motion.span>
        {wide && (
          <motion.span
            animate={leaf2}
            initial={{ rotateY: state === 'cleared' ? 60 : 0 }}
            className="absolute inset-y-0 right-0 w-1/2 origin-right rounded-t-sm border-l-2 border-black/30"
            style={{ background: 'linear-gradient(270deg, #7a5539, #6b4a35 60%, #5c3f2c)' }}
          >
            <span className="absolute left-[18%] right-[18%] top-[10%] h-[30%] rounded-[2px] border-2 border-[#2a1a10]" style={{ background: state === 'locked' ? '#0d1022' : WINDOW_TINT[level.id] }} />
          </motion.span>
        )}

        {/* Lock + chain */}
        {state === 'locked' && (
          <span aria-hidden className="absolute inset-0 grid place-items-center">
            <span className="absolute left-[-6%] right-[-6%] top-[52%] h-[5%] -rotate-12 rounded-full bg-[repeating-linear-gradient(90deg,#9aa0a8_0_6px,#5d636b_6px_8px)]" />
            <span className="absolute left-[-6%] right-[-6%] top-[52%] h-[5%] rotate-12 rounded-full bg-[repeating-linear-gradient(90deg,#9aa0a8_0_6px,#5d636b_6px_8px)]" />
            <span className="relative mt-[12%] grid aspect-square w-[42%] place-items-center rounded-md border-2 border-[#6b5212] bg-[#c9a23a] text-[#3b2c08] shadow-md">
              <Lock className="h-[60%] w-[60%]" strokeWidth={3} />
            </span>
          </span>
        )}

        {state === 'cleared' && (
          <span aria-hidden className="absolute -right-[22%] -top-[8%] grid aspect-square w-[44%] place-items-center rounded-full border-2 border-[#1f5a35] bg-mint text-[#0f2d1a] shadow-md">
            <Check className="h-[65%] w-[65%]" strokeWidth={4} />
          </span>
        )}
      </span>
    </motion.button>
  )
})
