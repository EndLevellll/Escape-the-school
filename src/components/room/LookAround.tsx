/* "Look around": after the five questions the room fills the screen, zoomed in
   as if you were standing in it. Drag (or use the arrow keys / arrow buttons)
   to look around with your flashlight, and click the object you think hides
   the exit-code digit. Other objects give a joke, and one holds an excuse note.
   After a while the right object starts to glow, so nobody gets stuck. */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent } from 'motion/react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flashlight } from 'lucide-react'
import { RoomArt } from './RoomScene'
import type { Hotspot, LevelId } from '../../game/types'
import { sfx } from '../../game/audio'
import { springs } from '../../game/motion'

const SCENE_W = 1600
const SCENE_H = 900
/** How far in we are zoomed, compared with seeing the whole width of the room. */
const ZOOM = 1.8
/** Seconds before the right object starts to glow (almost at once, so nobody wanders around for long). */
const HINT_AFTER = 1

interface Props {
  room: LevelId
  hotspots: Hotspot[]
  found: string[]
  onFind: (h: Hotspot) => void
  /** After the digit is found: the player is just looking for the excuse note, and can leave any time. */
  onLeave?: () => void
}

export function LookAround({ room, hotspots, found, onFind, onLeave }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 1200, h: 700 })
  const [message, setMessage] = useState<{ id: string; text: string; kind: Hotspot['kind'] } | null>(null)
  const [glow, setGlow] = useState(false)
  const [light, setLight] = useState<{ x: number; y: number } | null>(null)
  const drag = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null)

  // The visible window into the scene, in scene units, matching the screen's shape.
  const aspect = size.h / Math.max(1, size.w)
  let viewW = SCENE_W / ZOOM
  let viewH = viewW * aspect
  if (viewH > SCENE_H) {
    viewH = SCENE_H
    viewW = viewH / aspect
  }
  const maxX = SCENE_W - viewW
  const maxY = SCENE_H - viewH
  const clampX = useCallback((x: number) => Math.max(0, Math.min(maxX, x)), [maxX])
  const clampY = useCallback((y: number) => Math.max(0, Math.min(maxY, y)), [maxY])

  // Start looking at the far side of the room from the digit, so it isn't handed to you.
  const digitSpot = hotspots.find((h) => h.kind === 'digit')
  // What the hint glow points at: the digit, or (once you have it) the excuse note you haven't found yet.
  const excuseSpot = hotspots.find((h) => h.kind === 'excuse')
  const glowSpot = onLeave ? (excuseSpot && !found.includes(excuseSpot.id) ? excuseSpot : undefined) : digitSpot
  const startX = digitSpot && digitSpot.at[0] + digitSpot.at[2] / 2 < SCENE_W / 2 ? maxX : 0
  const vx = useMotionValue(startX)
  const vy = useMotionValue(maxY * 0.4)
  const [view, setView] = useState({ x: startX, y: maxY * 0.4 })
  useMotionValueEvent(vx, 'change', (x) => setView((v) => ({ ...v, x })))
  useMotionValueEvent(vy, 'change', (y) => setView((v) => ({ ...v, y })))

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Keep the view inside the room when the screen size changes.
  useEffect(() => {
    vx.set(clampX(vx.get()))
    vy.set(clampY(vy.get()))
  }, [clampX, clampY, vx, vy])

  useEffect(() => {
    const t = window.setTimeout(() => setGlow(true), HINT_AFTER * 1000)
    return () => window.clearTimeout(t)
  }, [])

  const lookTo = (x: number, y: number) => {
    void animate(vx, clampX(x), springs.gentle)
    void animate(vy, clampY(y), springs.gentle)
  }
  const nudge = (dx: number, dy: number) => lookTo(vx.get() + dx * viewW * 0.3, vy.get() + dy * viewH * 0.3)
  const centreOn = (h: Hotspot) => {
    const [x, y, w, hh] = h.at
    lookTo(x + w / 2 - viewW / 2, y + hh / 2 - viewH / 2)
  }

  const unitsPerPx = viewW / Math.max(1, size.w)

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, vx: vx.get(), vy: vy.get(), moved: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = box.current?.getBoundingClientRect()
    if (rect) setLight({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    const d = drag.current
    if (!d || !(e.buttons & 1)) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) > 6) d.moved = true
    if (d.moved) {
      vx.set(clampX(d.vx - dx * unitsPerPx))
      vy.set(clampY(d.vy - dy * unitsPerPx))
    }
  }
  // Let a click that ends a drag see that it was a drag, then forget it.
  const onPointerUp = () => {
    window.setTimeout(() => (drag.current = null), 0)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]
    if (!dir) return
    e.preventDefault()
    nudge(dir[0], dir[1])
  }

  const search = (h: Hotspot) => {
    if (drag.current?.moved) return
    if (h.kind === 'digit') {
      sfx.unlock()
      onFind(h)
      return
    }
    sfx.step()
    if (h.kind === 'excuse' && !found.includes(h.id)) onFind(h)
    setMessage({ id: h.id, text: h.text, kind: h.kind })
  }

  useEffect(() => {
    if (!message) return
    const t = window.setTimeout(() => setMessage(null), 4500)
    return () => window.clearTimeout(t)
  }, [message])

  return (
    <section aria-labelledby="look-title" className="relative flex min-h-0 flex-1 flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-4">
        <div className="max-w-xl rounded-2xl bg-ink/90 px-4 py-2.5 text-center shadow-lg">
          <h2 id="look-title" className="flex items-center justify-center gap-2 font-display text-lg">
            <Flashlight size={20} aria-hidden className="text-amber" /> {onLeave ? 'Look for the excuse note' : 'Find the exit-code digit'}
          </h2>
          <p className="text-sm font-semibold text-mist">
            {onLeave
              ? 'You have the digit. Mr. Kevin hides one excuse note in every room.'
              : glow
                ? 'Something in here is glowing…'
                : 'Drag to look around. Click anything that looks suspicious.'}
          </p>
          {onLeave && (
            <button type="button" className="btn-game pointer-events-auto mt-2 !min-h-[44px] !px-4 !py-1 text-sm" onClick={onLeave}>
              Back to the hallway
            </button>
          )}
        </div>
      </div>

      <div
        ref={box}
        tabIndex={0}
        aria-label="The room. Use the arrow keys to look around, and Tab to the things you can search."
        className="relative min-h-[70dvh] flex-1 cursor-grab touch-none select-none overflow-hidden bg-[#f3f4f5] outline-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setLight(null)}
        onKeyDown={onKeyDown}
      >
        <svg viewBox={`${view.x} ${view.y} ${viewW} ${viewH}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <RoomArt id={room} />
          {hotspots.map((h) => {
            const [x, y, w, hh] = h.at
            return (
              <g key={h.id}>
                {glow && h === glowSpot && (
                  <rect x={x - 6} y={y - 6} width={w + 12} height={hh + 12} rx="14" fill="#ffc857" fillOpacity=".12" stroke="#ffc857" strokeWidth="6" className="look-glow" />
                )}
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={hh}
                  rx="10"
                  role="button"
                  tabIndex={0}
                  aria-label={`${h.label}${found.includes(h.id) ? ' (searched)' : ''}`}
                  className="look-spot"
                  onFocus={(e) => {
                    // Only slide the view for keyboard focus (Tab), not for mouse clicks.
                    if (e.currentTarget.matches(':focus-visible')) centreOn(h)
                  }}
                  onClick={() => search(h)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      search(h)
                    }
                  }}
                />
              </g>
            )
          })}
        </svg>

        {/* flashlight: dark around the edges, bright where you point */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at ${light ? `${light.x}px ${light.y}px` : '50% 55%'}, transparent 0, transparent 190px, rgb(12 14 34 / .55) 340px)`,
          }}
        />

        <div className="absolute bottom-4 right-4 z-10 grid grid-cols-3 gap-1.5">
          <span />
          <button type="button" className="icon-btn bg-ink/80" aria-label="Look up" onClick={() => nudge(0, -1)}><ArrowUp size={20} aria-hidden /></button>
          <span />
          <button type="button" className="icon-btn bg-ink/80" aria-label="Look left" onClick={() => nudge(-1, 0)}><ArrowLeft size={20} aria-hidden /></button>
          <button type="button" className="icon-btn bg-ink/80" aria-label="Look down" onClick={() => nudge(0, 1)}><ArrowDown size={20} aria-hidden /></button>
          <button type="button" className="icon-btn bg-ink/80" aria-label="Look right" onClick={() => nudge(1, 0)}><ArrowRight size={20} aria-hidden /></button>
        </div>
      </div>

      <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-28 z-20 flex justify-center px-4 sm:bottom-6">
        <AnimatePresence mode="wait">
          {message && (
            <motion.div
              key={message.id}
              className="paper relative max-w-md p-4 pt-5"
              initial={{ opacity: 0, y: 12, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={springs.gentle}
            >
              <span className="tape" aria-hidden />
              {message.kind === 'excuse' && <p className="font-display text-sm text-[#8a5a00]">Excuse note found! Mr. Kevin will read it later…</p>}
              <p className={message.kind === 'empty' ? 'font-semibold' : 'font-hand text-xl'}>{message.text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
