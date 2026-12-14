/* The school: the main navigation of the game.
   Click a door → the student walks there (taking the stairs) → the door
   swings open → the room loads. Rooms are safe; the hallways are not.
   Mr. Kevin roams every floor, and the more wrong answers you've given
   (threat), the faster he walks and the more often he heads for your floor.
   If he reaches you in the open, you're caught. Each floor has a hiding
   place: the shoe cubbies, the lockers, and the cleaning cupboard. */
import { BisEmblem } from '../components/school/BisEmblem'
import { school } from '../data/school'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { EyeOff } from 'lucide-react'
import { levels } from '../data/levels'
import { kevinWalkLines } from '../data/story'
import { Hud } from '../components/hud/Hud'
import { HidingBack, HidingFront, type HidePhase } from '../components/school/HidingPlaces'
import { SchoolBuilding } from '../components/school/SchoolBuilding'
import { RoomDoor, type DoorHandle, type DoorState } from '../components/school/RoomDoor'
import { Student } from '../components/characters/Student'
import { MrKevin } from '../components/characters/MrKevin'
import { isUnlocked, threatBand, useGame } from '../game/state'
import { FLOOR_Y, HIDE_PLACES, hidePlace, isHideSpot, routeBetween, routeXY, spotPoint, type HidePlace, type Spot } from '../game/map'
import { sfx, setDanger } from '../game/audio'
import { springs } from '../game/motion'
import type { LevelId } from '../game/types'

const WALK_SPEED = 34 // % of map width per second

export function SchoolMap() {
  const { state, dispatch } = useGame()
  const start = spotPoint(state.spot, levels)
  const x = useMotionValue(start.x)
  const y = useMotionValue(start.y)
  const [walking, setWalking] = useState(false)
  const [facing, setFacing] = useState<'left' | 'right'>('right')
  const [toast, setToast] = useState<string | null>(null)
  const doors = useRef<Partial<Record<LevelId, DoorHandle | null>>>({})
  const scroller = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const walkToken = useRef(0)
  const walkAnims = useRef<{ stop: () => void }[]>([])
  // Hiding animation: which hiding place is in use, and how far along the animation is.
  const [hide, setHideState] = useState<{ place: HidePlace; phase: HidePhase } | null>(() =>
    isHideSpot(state.spot) ? { place: hidePlace(state.spot), phase: 'in' } : null,
  )
  const hideRef = useRef(hide)
  const setHide = (h: typeof hide) => {
    hideRef.current = h
    setHideState(h)
  }
  const hideSeq = useRef(0)
  // Only fully inside counts: Mr. Kevin can still spot you while the door is open.
  const hidden = hide?.phase === 'in' && isHideSpot(state.spot) && !walking
  const hiddenRef = useRef(hidden)
  hiddenRef.current = hidden
  const here = spotPoint(state.spot, levels)

  // Night: the hallways are dark except for a small pool of torchlight around the student.
  // (Doors, Hide buttons, Mr. Kevin and his torch sit above the darkness so you can still find your way.)
  const lightY = useTransform(y, (v) => v - 6)
  const studentLeft = useMotionTemplate`${x}%`
  const studentTop = useMotionTemplate`${y}%`
  const darkness = useMotionTemplate`radial-gradient(ellipse 11% 17% at ${x}% ${lightY}%, rgb(255 214 140 / 0.1) 0%, rgb(5 6 15 / 0) 45%, rgb(5 6 15 / 0.6) 70%, rgb(4 5 14 / 0.88) 100%)`

  const doorState = (id: LevelId): DoorState =>
    state.cleared.includes(id) ? 'cleared' : isUnlocked(state, id) ? 'open' : 'locked'

  // keep the student in view on narrow screens
  const follow = (px: number) => {
    const el = scroller.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: (px / 100) * el.scrollWidth - el.clientWidth / 2, behavior: 'smooth' })
  }

  useEffect(() => {
    follow(start.x)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(t)
  }, [toast])

  // Caught: he walks you back to the main entrance. Stop any walk that was going on.
  const caughtCount = state.stats.caught
  const firstCaught = useRef(caughtCount)
  useEffect(() => {
    if (caughtCount === firstCaught.current) return
    walkToken.current++
    walkAnims.current.forEach((a) => a.stop())
    busy.current = false
    setWalking(false)
    hideSeq.current++
    setHide(null)
    const p = spotPoint('entrance', levels)
    x.set(p.x)
    y.set(p.y)
    follow(p.x)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caughtCount])

  /** Walk to a spot. Returns false if the walk was cut short (caught on the way). */
  const walkTo = async (target: Spot) => {
    const token = ++walkToken.current
    const route = routeBetween(state.spot, target, levels)
    setWalking(true)
    const stepTimer = window.setInterval(sfx.step, 260)
    try {
      for (const p of route) {
        const dx = p.x - x.get()
        const dy = p.y - y.get()
        if (Math.abs(dx) > 0.1) setFacing(dx < 0 ? 'left' : 'right')
        follow(p.x)
        const dist = Math.hypot(dx, dy * 0.8)
        const duration = Math.max(0.25, dist / WALK_SPEED)
        walkAnims.current = [animate(x, p.x, { duration, ease: 'linear' }), animate(y, p.y, { duration, ease: 'linear' })]
        await Promise.all(walkAnims.current)
        if (walkToken.current !== token) return false
      }
    } finally {
      window.clearInterval(stepTimer)
    }
    if (walkToken.current !== token) return false
    setWalking(false)
    dispatch({ type: 'moveTo', spot: target })
    return true
  }

  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

  /** Duck behind the cubbies or into the plant, or open the door, step in and shut it. */
  const enterHiding = async (place: HidePlace) => {
    const token = walkToken.current
    const seq = ++hideSeq.current
    const hasDoor = place.kind === 'locker' || place.kind === 'cupboard'
    if (hasDoor) {
      setHide({ place, phase: 'opening' })
      sfx.door()
      await wait(330)
      if (walkToken.current !== token) return
    }
    hideSound(place.kind)
    setHide({ place, phase: 'stepping' })
    await wait(hasDoor ? 420 : 380)
    if (walkToken.current !== token || hideSeq.current !== seq) return
    setHide({ place, phase: 'in' })
    if (hasDoor) sfx.click()
  }

  /** Open the door (or stand up), then let the walk start; the door shuts behind you. */
  const leaveHiding = async () => {
    const h = hideRef.current
    if (!h || h.phase !== 'in') return
    const seq = ++hideSeq.current
    const hasDoor = h.place.kind === 'locker' || h.place.kind === 'cupboard'
    setHide({ place: h.place, phase: 'exiting' })
    if (hasDoor) sfx.door()
    else hideSound(h.place.kind)
    await wait(hasDoor ? 380 : 300)
    window.setTimeout(() => {
      if (hideSeq.current !== seq) return
      setHide({ place: h.place, phase: 'closing' })
      window.setTimeout(() => hideSeq.current === seq && setHide(null), 450)
    }, 380)
  }

  const hideAt = async (place: HidePlace) => {
    if (busy.current || state.spot === place.id) return
    busy.current = true
    sfx.click()
    await leaveHiding()
    if (await walkTo(place.id)) await enterHiding(place)
    busy.current = false
  }

  const goTo = async (id: LevelId) => {
    if (busy.current) return
    const level = levels.find((l) => l.id === id)!
    const ds = doorState(id)
    if (ds === 'locked') {
      sfx.locked()
      doors.current[id]?.rattle()
      const i = levels.findIndex((l) => l.id === id)
      setToast(`Locked. Finish the ${levels[i - 1].name} first.`)
      return
    }
    busy.current = true
    sfx.click()
    await leaveHiding()
    if (!(await walkTo(id))) return
    const token = walkToken.current
    sfx.door()
    void doors.current[id]?.swing()
    await new Promise((r) => window.setTimeout(r, 550))
    if (walkToken.current !== token) return // caught in the doorway
    busy.current = false
    dispatch({ type: 'enterRoom', id: level.id })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-ink">
      <Hud />
      <main className="flex flex-1 flex-col">
        <h1 className="sr-only">School map</h1>
        <div ref={scroller} className="no-scrollbar flex-1 overflow-x-auto overflow-y-hidden px-2 pb-3 pt-4 sm:px-4">
          <div className="mx-auto" style={{ width: 'min(100%, calc((100dvh - 150px) * 1.6))', minWidth: 760 }}>
            {/* roof */}
            <div aria-hidden className="relative mx-[3%] h-10 sm:h-14">
              <div className="absolute inset-0 bg-[#1a2a5c]" style={{ clipPath: 'polygon(4% 100%, 12% 0, 88% 0, 96% 100%)' }} />
              <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded border-2 border-[#ffc61a] bg-[#1f3f8f] py-0.5 pl-1 pr-3 font-display text-xs text-white sm:text-sm">
                <BisEmblem className="h-7 w-7 sm:h-9 sm:w-9" />
                {school.name}
              </div>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-b-lg border-x-[6px] border-b-[6px] border-[#1a2a5c] shadow-[0_20px_60px_rgb(0_0_0/0.6)]">
              <SchoolBuilding />

              <KevinOnMap
                key={`kevin-${caughtCount}`}
                playerX={x}
                playerY={y}
                playerFloor={here.floor}
                threat={state.threat}
                paused={state.caught}
                hiddenRef={hiddenRef}
                onCatch={() => dispatch({ type: 'caughtNow' })}
                onSneakPast={() => dispatch({ type: 'hid' })}
              />

              {/* darkness + flashlight */}
              <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-10" style={{ background: darkness }} />

              {/* doors sit above the darkness so they stay readable */}
              <div className="absolute inset-0 z-20">
                {levels.map((l) => (
                  <RoomDoor
                    key={l.id}
                    ref={(h) => {
                      doors.current[l.id] = h
                    }}
                    level={l}
                    state={doorState(l.id)}
                    onActivate={() => void goTo(l.id)}
                  />
                ))}
              </div>

              {/* the student, with the hiding place's inside behind and its door in front */}
              {hide && <HidingBack place={hide.place} />}
              <motion.div
                className="pointer-events-none absolute z-30 h-[12%] -translate-x-1/2 -translate-y-full"
                style={{ left: studentLeft, top: studentTop }}
              >
                <motion.div className="h-full" style={{ originY: 1 }} animate={pose(hide)} transition={{ type: 'spring', stiffness: 320, damping: 24 }}>
                  <Student house={state.house} facing={facing} walking={walking} className="h-full" />
                </motion.div>
              </motion.div>
              {hide && <HidingFront place={hide.place} phase={hide.phase} />}

              {/* Hide buttons sit above the hiding places, so a curtain or a box can't cover them */}
              <div className="pointer-events-none absolute inset-0 z-[32] [&>button]:pointer-events-auto">
                {HIDE_PLACES.map((spot) => {
                  const inHere = hidden && state.spot === spot.id
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => void hideAt(spot)}
                      aria-label={inHere ? `Hiding in ${spot.name}` : `Hide in ${spot.name}`}
                      aria-pressed={inHere}
                      className={`absolute flex -translate-x-1/2 items-center gap-1 rounded-full border-2 px-2 py-0.5 font-display text-[clamp(8px,0.9vw,12px)] shadow transition-[background-color,transform] duration-150 active:scale-95 ${
                        inHere ? 'border-mint bg-mint text-[#0f2d1a]' : 'border-white/40 bg-ink/85 text-white hover:bg-ink'
                      }`}
                      style={{ left: `${spot.x}%`, top: `${FLOOR_Y[spot.floor] - 23}%` }}
                    >
                      <EyeOff size={12} aria-hidden /> {inHere ? 'Hiding' : 'Hide'}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <p className="px-4 pb-4 text-center text-sm font-semibold text-mist">
          Click a glowing door to walk there. Rooms are safe, the hallways are not: if Mr. Kevin comes to your floor, hide or slip into a room.
        </p>
      </main>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.p
              key={toast}
              className="rounded-xl border-2 border-black/40 bg-alarm-deep px-4 py-2 font-bold text-white shadow-lg"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, transition: { duration: 0.15 } }}
              transition={springs.snappy}
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/** The sound of getting into (or out of) a hiding place without a door. */
function hideSound(kind: HidePlace['kind']) {
  if (kind === 'bush') sfx.rustle()
  else if (kind === 'box') sfx.box()
  else if (kind === 'curtain') sfx.swish()
}

/** How the student's body changes while hiding: duck low, crouch in the plant, or squeeze into a narrow locker. */
function pose(hide: { place: HidePlace; phase: HidePhase } | null) {
  const inside = hide && (hide.phase === 'stepping' || hide.phase === 'in')
  if (!inside) return { scaleX: 1, scaleY: 1, filter: 'brightness(1)' }
  const { kind } = hide.place
  if (kind === 'bush' || kind === 'box') return { scaleX: 1.04, scaleY: kind === 'box' ? 0.5 : 0.55, filter: 'brightness(0.8)' }
  if (kind === 'curtain') return { scaleX: 0.85, scaleY: 1, filter: 'brightness(0.8)' }
  if (kind === 'cubbies') {
    // crouch behind the cubbies; once hidden, peek over the top now and then
    return hide.phase === 'in'
      ? { scaleX: 1.06, scaleY: [0.62, 0.62, 0.99, 0.99, 0.62], filter: 'brightness(1)', transition: { scaleY: { duration: 6, repeat: Infinity, times: [0, 0.6, 0.65, 0.9, 0.95] } } }
      : { scaleX: 1.08, scaleY: 0.62, filter: 'brightness(1)' }
  }
  return { scaleX: kind === 'locker' ? 0.62 : 0.9, scaleY: 0.97, filter: 'brightness(0.75)' }
}

const KEVIN_SPEED = [8, 10, 13, 17] // % of map width per second, by danger level
const HUNT_CHANCE = [0.2, 0.35, 0.6, 0.9] // how often he heads for your floor
const CATCH_X = 4.5
/* Only for the automated tests: 'calm' = he can't catch anyone, 'hunt' = he always heads for you.
   Players never set this, so for them he roams normally. */
const testMode = () => {
  try {
    return localStorage.getItem('escape-the-school:kevin')
  } catch {
    return null
  }
}
const SAME_FLOOR_Y = 4

interface KevinProps {
  playerX: MotionValue<number>
  playerY: MotionValue<number>
  playerFloor: 1 | 2 | 3
  threat: number
  paused: boolean
  hiddenRef: { current: boolean }
  onCatch: () => void
  onSneakPast: () => void
}

/** Mr. Kevin roaming the school with his flashlight, taking the stairs between floors. */
function KevinOnMap({ playerX, playerY, playerFloor, threat, paused, hiddenRef, onCatch, onSneakPast }: KevinProps) {
  const band = threatBand(threat)
  const live = useRef({ band, playerFloor, paused, onCatch, onSneakPast })
  live.current = { band, playerFloor, paused, onCatch, onSneakPast }

  // He starts on a floor away from you.
  const [start] = useState(() => ({ x: 25 + Math.random() * 50, floor: (playerFloor === 1 ? 3 : 1) as 1 | 2 | 3 }))
  const kx = useMotionValue(start.x)
  const ky = useMotionValue(FLOOR_Y[start.floor])
  const left = useMotionTemplate`${kx}%`
  const top = useMotionTemplate`${ky}%`
  const [gait, setGait] = useState<'left' | 'right' | 'front'>('front')
  const [floor, setFloor] = useState(start.floor)
  const [coming, setComing] = useState<number | null>(null)
  const [onYourFloor, setOnYourFloor] = useState(false)
  const [line, setLine] = useState<string | null>(null)
  const fast = band === 3

  // Walk, stop and look, pick somewhere else to go. Often that's your floor.
  useEffect(() => {
    let cancelled = false
    let timer = 0
    let anims: { stop: () => void }[] = []
    let cur = { ...start }
    const pause = (ms: number) => new Promise<void>((done) => { timer = window.setTimeout(done, ms) })
    const step = async (p: { x: number; y: number }) => {
      const dx = p.x - kx.get()
      const dy = p.y - ky.get()
      if (Math.abs(dx) > 0.2) setGait(dx < 0 ? 'left' : 'right')
      const duration = Math.max(0.2, Math.hypot(dx, dy * 0.8) / KEVIN_SPEED[live.current.band])
      anims = [animate(kx, p.x, { duration, ease: 'linear' }), animate(ky, p.y, { duration, ease: 'linear' })]
      await Promise.all(anims)
    }
    const mode = testMode()
    void (async () => {
      await pause(mode === 'hunt' ? 300 : 2500)
      while (!cancelled) {
        const { band: b, playerFloor: pf } = live.current
        const hunting = mode === 'hunt' || Math.random() < HUNT_CHANCE[b]
        const target = (hunting ? pf : ([1, 2, 3] as const)[Math.floor(Math.random() * 3)]) as 1 | 2 | 3
        const tx = hunting && target === pf ? Math.min(86, Math.max(14, playerX.get() + (Math.random() * 20 - 10))) : 20 + Math.random() * 60
        if (target !== cur.floor && target === pf) {
          // Fair warning before he climbs the stairs to you.
          setComing(target)
          sfx.kevin()
          await pause(2600)
          if (cancelled) return
        }
        for (const p of routeXY({ x: kx.get(), floor: cur.floor }, { x: tx, floor: target })) {
          await step(p)
          if (cancelled) return
        }
        cur = { x: tx, floor: target }
        setFloor(target)
        setComing(null)
        setGait('front')
        await pause(1300 + Math.random() * 1500)
      }
    })()
    return () => {
      cancelled = true
      anims.forEach((a) => a.stop())
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Is he near you? Caught if you're in the open; if you're hiding, he walks right past.
  useEffect(() => {
    if (testMode() === 'calm') return
    const graceUntil = { t: Date.now() + 2500 }
    let wasPaused = false
    let passed = false
    let caught = false
    let sameBefore = false
    const id = window.setInterval(() => {
      const { paused: p } = live.current
      if (p) {
        wasPaused = true
        return
      }
      if (wasPaused) {
        wasPaused = false
        graceUntil.t = Date.now() + 2500
      }
      const same = Math.abs(ky.get() - playerY.get()) < SAME_FLOOR_Y
      if (same !== sameBefore) {
        sameBefore = same
        setOnYourFloor(same)
      }
      const dx = Math.abs(kx.get() - playerX.get())
      if (!same || dx > 14) passed = false
      if (!same || dx > CATCH_X || Date.now() < graceUntil.t || caught) return
      if (hiddenRef.current) {
        if (!passed) {
          passed = true
          setLine("I know you're here somewhere…")
          window.setTimeout(sfx.phew, 1400)
          live.current.onSneakPast()
        }
      } else {
        caught = true
        live.current.onCatch()
      }
    }, 100)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // You can hear him: footsteps louder as he gets closer, from his side of the screen,
  // and a heartbeat under the music when he's on your floor.
  useEffect(() => {
    let lastX = kx.get()
    let lastY = ky.get()
    const id = window.setInterval(() => {
      const x = kx.get()
      const y = ky.get()
      const moving = Math.abs(x - lastX) + Math.abs(y - lastY) > 0.05
      lastX = x
      lastY = y
      if (live.current.paused) {
        setDanger(0)
        return
      }
      const dx = x - playerX.get()
      const same = Math.abs(y - playerY.get()) < SAME_FLOOR_Y
      setDanger(same ? (Math.abs(dx) < 25 ? 3 : 2) : 0)
      if (!moving) return
      const near = Math.max(0, 1 - Math.abs(dx) / 80)
      const vol = (same ? 0.08 + 0.24 * near : 0.035 * near)
      if (vol > 0.01) sfx.kevinStep(vol, dx / 45)
    }, 430)
    return () => {
      window.clearInterval(id)
      setDanger(0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Every so often he says one of his lines out loud while walking.
  useEffect(() => {
    let t: number
    let last = -1
    const next = (delay: number) => {
      t = window.setTimeout(() => {
        let i = Math.floor(Math.random() * kevinWalkLines.length)
        if (i === last) i = (i + 1) % kevinWalkLines.length
        last = i
        setLine(kevinWalkLines[i])
        t = window.setTimeout(() => {
          setLine(null)
          next(5000 + Math.random() * 6000)
        }, 3200)
      }, delay)
    }
    next(2500 + Math.random() * 2500)
    return () => window.clearTimeout(t)
  }, [])

  // Kevin walks behind the doors, but his speech bubble floats above them,
  // so both layers share the same position.
  const walk = {
    style: { top, left },
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.6 },
  }
  const warning = coming ? `Footsteps on the stairs! Mr. Kevin is coming to floor ${coming}. Hide!` : onYourFloor ? 'Mr. Kevin is on your floor!' : null
  // The warning pops up, then gets out of the way after a few seconds (the heartbeat and his torch keep telling you he's near).
  const [shownWarning, setShownWarning] = useState<string | null>(null)
  useEffect(() => {
    setShownWarning(warning)
    if (!warning) return
    const t = window.setTimeout(() => setShownWarning(null), 3500)
    return () => window.clearTimeout(t)
  }, [warning])

  return (
    <>
      <motion.div
        className="pointer-events-none absolute z-[15] h-[17%] -translate-x-1/2 -translate-y-full"
        {...walk}
      >
        {/* flashlight cone */}
        <div
          aria-hidden
          className="absolute left-1/2 top-[30%] h-[80%] w-[300%] -translate-x-1/2 mix-blend-screen"
          style={{ background: 'radial-gradient(ellipse at 50% 25%, rgb(255 225 150 / .55), rgb(255 225 150 / .18) 45%, transparent 72%)' }}
        />
        <MrKevin
          fullBody
          walking={gait !== 'front'}
          look={gait}
          stepSeconds={fast ? 0.55 : 0.95}
          className="relative h-full"
          title={`Mr. Kevin, on floor ${floor}`}
        />
      </motion.div>
      <motion.div
        className="pointer-events-none absolute z-[25] h-[17%] w-0 -translate-y-full"
        {...walk}
      >
  <AnimatePresence>
    {line && (
      <motion.p
        key={line}
        role="status"
        className="absolute bottom-[104%] left-1/2 w-max max-w-[11rem] -translate-x-1/2 rounded-xl border-2 border-paper-ink bg-paper px-2.5 py-1 text-center font-hand text-sm leading-tight text-paper-ink shadow-lg sm:max-w-[14rem] sm:text-base"
        initial={{ opacity: 0, y: 6, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -4, transition: { duration: 0.15 } }}
        transition={springs.snappy}
      >
        {line}
        <span aria-hidden className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-paper-ink bg-paper" />
      </motion.p>
    )}
  </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {shownWarning && (
          <motion.div
            key={shownWarning}
            role="status"
            className="absolute left-1/2 top-3 z-40 w-max max-w-[92%] -translate-x-1/2 rounded-xl border-2 border-black/50 bg-alarm-deep px-4 py-1.5 text-center font-display text-sm text-white shadow-lg sm:text-base"
            initial={{ y: -30, opacity: 0, rotate: -3 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: -20, opacity: 0, transition: { duration: 0.15 } }}
            transition={springs.bouncy}
          >
            {shownWarning}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
