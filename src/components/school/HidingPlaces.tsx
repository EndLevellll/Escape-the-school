/* The hiding animation on the map. While you use a hiding place, a moving copy
   of it is drawn exactly on top of the still picture:
   - floor 1: you duck down behind the shoe cubbies and peek over now and then
   - floor 2: a locker door swings open, you squeeze in, it shuts, your eyes glow in the vents
   - floor 3: the staff cupboard opens (mop and bucket inside), you step in, it shuts
   - every floor: crouch behind the big potted plant; the leaves shiver and your eyes peek out
   The back layer (inside of the locker/cupboard) sits under the student; the front
   layer (the door, or the cubbies) sits over the student. */
import { motion } from 'motion/react'
import { FLOOR_TOP, type HidePlace } from '../../game/map'
import { BUSH, CUBBIES, CUPBOARD, CupboardDoorFace, LOCKERS, LockerDoorFace, PottedPlant, ShoeCubbies } from './SchoolBuilding'

export type HidePhase = 'opening' | 'stepping' | 'in' | 'exiting' | 'closing'

const LOCKER_W = LOCKERS.width / 2
const LOCKER_X = LOCKERS.x + LOCKER_W // left edge of the second locker
const SPOT: Record<'locker' | 'cupboard', { left: number; width: number }> = {
  locker: { left: LOCKER_X, width: LOCKER_W },
  cupboard: { left: CUPBOARD.x - CUPBOARD.width / 2, width: CUPBOARD.width },
}
const door = { type: 'spring', stiffness: 260, damping: 22 } as const

/** A floor band: same box as the floor in SchoolBuilding, so the copies line up exactly. */
function Band({ floor, z, children }: { floor: 1 | 2 | 3; z: string; children: React.ReactNode }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 ${z}`} style={{ top: `${FLOOR_TOP[floor]}%`, height: '33.34%' }}>
      {children}
    </div>
  )
}

export function HidingBack({ place }: { place: HidePlace }) {
  const { kind, floor } = place
  if (kind !== 'locker' && kind !== 'cupboard') return null
  const { left, width } = SPOT[kind]
  return (
    <Band floor={floor} z="z-[29]">
      <div className="absolute overflow-hidden bg-[#2b2620] shadow-[inset_0_0_12px_rgb(0_0_0/0.8)]" style={{ left: `${left}%`, width: `${width}%`, top: '30%', bottom: '9.6%' }}>
        {kind === 'locker' ? (
          <>
            {/* coat hook and a PE shirt */}
            <div className="absolute left-1/2 top-[8%] h-[3%] w-[30%] -translate-x-1/2 rounded-full bg-[#8d939b]" />
            <div className="absolute left-1/2 top-[11%] h-[18%] w-[70%] -translate-x-1/2 rounded-b-md bg-[#2fa37a]" />
          </>
        ) : (
          <>
            {/* shelf, mop and bucket */}
            <div className="absolute inset-x-0 top-[20%] h-[2%] bg-[#6b7079]" />
            <div className="absolute left-[18%] top-[10%] h-[10%] w-[22%] rounded-sm bg-[#e8eaee]" />
            <div className="absolute bottom-[4%] left-[14%] h-[70%] w-[5%] rotate-[8deg] bg-[#b98b4e]" />
            <div className="absolute bottom-[2%] left-[4%] h-[8%] w-[30%] rounded-b-full bg-[#d8d2c0]" />
            <div className="absolute bottom-0 right-[8%] h-[14%] w-[36%] rounded-b-md border-t-2 border-[#9aa0a8] bg-[#f1c232]" />
          </>
        )}
      </div>
    </Band>
  )
}

export function HidingFront({ place, phase }: { place: HidePlace; phase: HidePhase }) {
  const { kind, floor } = place
  if (kind === 'cubbies') {
    return (
      <Band floor={floor} z="z-[31]">
        <ShoeCubbies x={CUBBIES.x} width={CUBBIES.width} />
      </Band>
    )
  }
  if (kind === 'bush') {
    // The plant is drawn again over the student. It shivers when you push in or out,
    // and while you're inside, a pair of eyes peers out between the leaves.
    return (
      <Band floor={floor} z="z-[31]">
        <PottedPlant key={phase === 'in' ? 'still' : phase} x={place.x} rustle={phase !== 'in'} />
        {phase === 'in' && (
          <div className="absolute -translate-x-1/2" style={{ left: `${place.x}%`, width: `${BUSH.width}%`, top: `${BUSH.top}%`, bottom: '9.6%' }}>
            <PeekingEyes top="40%" gap />
          </div>
        )}
      </Band>
    )
  }
  const { left, width } = SPOT[kind]
  const open = phase === 'opening' || phase === 'stepping' || phase === 'exiting'
  return (
    <Band floor={floor} z="z-[31]">
      <div className="absolute" style={{ left: `${left}%`, width: `${width}%`, top: '30%', bottom: '9.6%', perspective: 500 }}>
        <motion.div
          className="absolute inset-0"
          style={{ transformOrigin: 'left center' }}
          initial={{ rotateY: 0 }}
          animate={{ rotateY: open ? -108 : 0 }}
          transition={door}
        >
          {kind === 'locker' ? <LockerDoorFace shade="#dcc08f" /> : <CupboardDoorFace />}
          {phase === 'in' && <PeekingEyes top={kind === 'locker' ? '5.5%' : '30%'} />}
        </motion.div>
      </div>
    </Band>
  )
}

/** Two eyes glancing left and right (through a vent, or a gap in the leaves), blinking now and then. */
function PeekingEyes({ top, gap = false }: { top: string; gap?: boolean }) {
  return (
    <motion.div
      className={`absolute flex items-center justify-center gap-[18%] ${gap ? 'inset-x-[24%] h-[9%] rounded-full bg-[#10210f] px-[4%] shadow-[0_0_4px_3px_#10210f]' : 'inset-x-[22%] h-[5%]'}`}
      style={{ top }}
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
