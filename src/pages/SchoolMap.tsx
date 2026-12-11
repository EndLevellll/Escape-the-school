/* The school: the main navigation of the game.
   Click a door → the student walks there (taking the stairs) → the door
   swings open → the room loads. Mr. Kevin patrols a floor; the closer he
   is (threat), the closer his floor is to yours. */
import { BisEmblem } from '../components/school/BisEmblem'
import { school } from '../data/school'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useTransform } from 'motion/react'
import { levels } from '../data/levels'
import { kevinWalkLines, pursuitLabels } from '../data/story'
import { Hud } from '../components/hud/Hud'
import { SchoolBuilding } from '../components/school/SchoolBuilding'
import { RoomDoor, type DoorHandle, type DoorState } from '../components/school/RoomDoor'
import { Student } from '../components/characters/Student'
import { MrKevin } from '../components/characters/MrKevin'
import { isUnlocked, threatBand, useGame } from '../game/state'
import { FLOOR_Y, routeBetween, spotPoint } from '../game/map'
import { sfx } from '../game/audio'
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

  // flashlight: darkness everywhere except around the student
  const lightY = useTransform(y, (v) => v - 7)
  const studentLeft = useMotionTemplate`${x}%`
  const studentTop = useMotionTemplate`${y}%`
  const darkness = useMotionTemplate`radial-gradient(ellipse 17% 24% at ${x}% ${lightY}%, rgb(5 6 15 / 0) 0%, rgb(5 6 15 / 0) 55%, rgb(5 6 15 / 0.38) 100%)`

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
    const route = routeBetween(state.spot, id, levels)
    setWalking(true)
    const stepTimer = window.setInterval(sfx.step, 260)
    for (const p of route) {
      const dx = p.x - x.get()
      const dy = p.y - y.get()
      if (Math.abs(dx) > 0.1) setFacing(dx < 0 ? 'left' : 'right')
      follow(p.x)
      const dist = Math.hypot(dx, dy * 0.8)
      const duration = Math.max(0.25, dist / WALK_SPEED)
      await Promise.all([animate(x, p.x, { duration, ease: 'linear' }), animate(y, p.y, { duration, ease: 'linear' })])
    }
    window.clearInterval(stepTimer)
    setWalking(false)
    dispatch({ type: 'moveTo', spot: id })
    sfx.door()
    void doors.current[id]?.swing()
    await new Promise((r) => window.setTimeout(r, 550))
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

              <KevinOnMap playerFloor={spotPoint(state.spot, levels).floor} threat={state.threat} />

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

              {/* the student */}
              <motion.div
                className="pointer-events-none absolute z-30 h-[12%] -translate-x-1/2 -translate-y-full"
                style={{ left: studentLeft, top: studentTop }}
              >
                <Student house={state.house} facing={facing} walking={walking} className="h-full" />
              </motion.div>
            </div>
          </div>
        </div>

        <p className="px-4 pb-4 text-center text-sm font-semibold text-mist">
          Click a glowing door to walk there. Each room you finish unlocks the next one.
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

/** Mr. Kevin patrolling a floor with his flashlight. */
function KevinOnMap({ playerFloor, threat }: { playerFloor: 1 | 2 | 3; threat: number }) {
  const band = threatBand(threat)
  const far = (playerFloor === 1 ? 3 : 1) as 1 | 2 | 3
  const near = (playerFloor === 2 ? 3 : 2) as 1 | 2 | 3
  const floor = band === 0 ? far : band === 1 ? near : playerFloor
  const [a, b] = band === 3 ? [30, 70] : [22, 78]
  const prevBand = useRef(band)
  const [alert, setAlert] = useState(false)

  // Every so often he says one of his lines out loud while walking.
  const [line, setLine] = useState<string | null>(null)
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

  useEffect(() => {
    if (band > prevBand.current || (band >= 2 && prevBand.current === band)) {
      sfx.kevin()
      setAlert(true)
      const t = window.setTimeout(() => setAlert(false), 2800)
      prevBand.current = band
      return () => window.clearTimeout(t)
    }
    prevBand.current = band
  }, [band])

  // Kevin walks behind the doors, but his speech bubble floats above them,
  // so both layers share the same walk.
  // One clock drives his position: walk across, stop and face you, walk back, stop again.
  const left = useMotionValue(`${a}%`)
  const [gait, setGait] = useState<'left' | 'right' | 'front'>('front')
  const fast = band === 3
  useEffect(() => {
    let cancelled = false
    let timer = 0
    let walkAnim: ReturnType<typeof animate> | null = null
    const pause = (ms: number) => new Promise<void>((done) => { timer = window.setTimeout(done, ms) })
    const walkTo = (to: number, dir: 'left' | 'right') => {
      setGait(dir)
      walkAnim = animate(left, `${to}%`, { duration: fast ? 3.2 : 6.4, ease: 'linear' })
      return walkAnim
    }
    left.set(`${a}%`)
    void (async () => {
      await pause(600)
      while (!cancelled) {
        await walkTo(b, 'right')
        if (cancelled) break
        setGait('front')
        await pause(fast ? 900 : 1900)
        if (cancelled) break
        await walkTo(a, 'left')
        if (cancelled) break
        setGait('front')
        await pause(fast ? 900 : 1900)
      }
    })()
    return () => {
      cancelled = true
      walkAnim?.stop()
      window.clearTimeout(timer)
    }
  }, [left, a, b, fast, floor])

  const walk = {
    style: { top: `${FLOOR_Y[floor]}%`, left },
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.6 },
  }

  return (
    <>
      <motion.div
        key={floor}
        className="pointer-events-none absolute z-[15] h-[17%] -translate-x-1/2 -translate-y-full"
        {...walk}
      >
        {/* flashlight cone */}
        <div
          aria-hidden
          className="absolute left-1/2 top-[35%] h-[70%] w-[260%] -translate-x-1/2"
          style={{ background: 'radial-gradient(ellipse at 50% 20%, rgb(255 230 160 / .35), transparent 70%)' }}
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
        key={`say-${floor}`}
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
        {alert && (
          <motion.div
            key="alert"
            role="status"
            className="absolute left-1/2 top-3 z-40 -translate-x-1/2 rounded-xl border-2 border-black/50 bg-alarm-deep px-4 py-1.5 font-display text-sm text-white shadow-lg sm:text-base"
            initial={{ y: -30, opacity: 0, rotate: -3 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: -20, opacity: 0, transition: { duration: 0.15 } }}
            transition={springs.bouncy}
          >
            Mr. Kevin: {pursuitLabels[band].toLowerCase()}! Floor {floor}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
