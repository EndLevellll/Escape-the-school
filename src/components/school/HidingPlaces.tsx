/* The hiding animation on the map. While you use a hiding place, a moving copy
   of it is drawn exactly on top of the still picture, in front of the student:
   - floor 1: crouch behind the lost-and-found box; your eyes peer out of the handle hole
   - floor 2: crouch in the big potted plant; the leaves shiver and your eyes peek out
   - floor 3: stand behind the curtain; it bulges, and your shoes stick out underneath */
import { motion } from 'motion/react'
import { CURTAIN, FLOOR_TOP, type HidePlace } from '../../game/map'
import { BOX, BUSH, CurtainPanel, LostAndFoundBox, PottedPlant } from './SchoolBuilding'

export type HidePhase = 'opening' | 'stepping' | 'in' | 'exiting' | 'closing'

/** A floor band: same box as the floor in SchoolBuilding, so the copies line up exactly. */
function Band({ floor, z, children }: { floor: 1 | 2 | 3; z: string; children: React.ReactNode }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 ${z}`} style={{ top: `${FLOOR_TOP[floor]}%`, height: '33.34%' }}>
      {children}
    </div>
  )
}

export function HidingFront({ place, phase }: { place: HidePlace; phase: HidePhase }) {
  const { kind, floor } = place
  if (kind === 'bush') {
    // The plant is drawn again over the student. It shivers when you push in or out,
    // and while you're inside, a pair of eyes peers out between the leaves.
    return (
      <Band floor={floor} z="z-[31]">
        <PottedPlant key={phase === 'in' ? 'still' : phase} x={place.x} rustle={phase !== 'in'} />
        {phase === 'in' && (
          <div className="absolute -translate-x-1/2" style={{ left: `${place.x}%`, width: `${BUSH.width}%`, top: `${BUSH.top}%`, bottom: '9.6%' }}>
            <PeekingEyes top="40%" gap="#10210f" />
          </div>
        )}
      </Band>
    )
  }
  if (kind === 'box') {
    // The box hops as you duck behind it, shuffles now and then, and your eyes peer out of the handle hole.
    return (
      <Band floor={floor} z="z-[31]">
        <motion.div
          key={phase === 'in' ? 'in' : 'moving'}
          className="absolute inset-0"
          initial={{ y: 0, x: 0 }}
          animate={phase === 'in' ? { x: [0, 0, 3, -2, 0] } : { y: [0, -6, 0] }}
          transition={phase === 'in' ? { duration: 5, repeat: Infinity, times: [0, 0.8, 0.86, 0.92, 1] } : { duration: 0.35 }}
        >
          <LostAndFoundBox x={place.x} />
          {phase === 'in' && (
            <div className="absolute -translate-x-1/2" style={{ left: `${place.x}%`, width: `${BOX.width}%`, top: `${BOX.top}%`, bottom: '9.6%' }}>
              <PeekingEyes top="32%" gap="#3a2614" />
            </div>
          )}
        </motion.div>
      </Band>
    )
  }
  if (kind === 'curtain') {
    // The curtain bulges around you and sways; your shoes stick out underneath.
    return (
      <Band floor={floor} z="z-[31]">
        <motion.div
          className="absolute inset-0"
          style={{ transformOrigin: `${place.x}% 12%` }}
          animate={
            phase === 'in'
              ? { scaleX: 1.14, skewX: [0, 0, 1.5, -1.5, 0] }
              : phase === 'closing'
                ? { scaleX: 1, skewX: 0 }
                : { scaleX: 1.08, skewX: [0, 3, -2, 0] }
          }
          transition={phase === 'in' ? { scaleX: { duration: 0.3 }, skewX: { duration: 6, repeat: Infinity, times: [0, 0.7, 0.8, 0.9, 1] } } : { duration: 0.4 }}
        >
          <CurtainPanel left={CURTAIN.left} width={CURTAIN.width} />
        </motion.div>
        {phase === 'in' && (
          // ...but the shoes stick out underneath
          <motion.div
            className="absolute flex -translate-x-1/2 items-end justify-center gap-[12%]"
            style={{ left: `${place.x}%`, width: '4.4%', bottom: '9%', height: '6%' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            {[0, 1].map((i) => (
              <motion.span
                key={i}
                className="block h-full w-[46%] rounded-t-full rounded-b-sm border border-black/40 bg-[#f2f2f2] shadow-[inset_0_-2px_0_#2f6fd6]"
                style={{ transformOrigin: 'bottom center', scaleX: i ? 1 : -1 }}
                animate={i ? { rotate: [0, 0, -12, 0, 0] } : undefined}
                transition={{ duration: 4, repeat: Infinity, times: [0, 0.6, 0.66, 0.72, 1] }}
              />
            ))}
          </motion.div>
        )}
      </Band>
    )
  }
  return null
}

/** Two eyes glancing left and right (through a gap in the leaves or the box's handle hole), blinking now and then. */
function PeekingEyes({ top, gap }: { top: string; gap: string }) {
  return (
    <motion.div
      className="absolute inset-x-[24%] flex h-[9%] items-center justify-center gap-[18%] rounded-full px-[4%]"
      style={{ top, background: gap, boxShadow: `0 0 4px 3px ${gap}` }}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0, 1] }}
      transition={{ duration: 0.9, times: [0, 0.6, 1] }}
    >
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          className="block aspect-square h-full rounded-full bg-white"
          animate={{ scaleY: [1, 1, 0.1, 1, 1], x: [0, -1.5, -1.5, 1.5, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.4, 0.45, 0.5, 1] }}
        >
          <span className="mx-auto mt-[30%] block h-[45%] w-[45%] rounded-full bg-[#111]" />
        </motion.span>
      ))}
    </motion.div>
  )
}
