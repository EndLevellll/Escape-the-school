/* =========================================================
   School map geometry. All values are percentages of the map
   box, so the map scales to any screen.
   ========================================================= */
import type { Level, LevelId } from './types'

export type Spot = LevelId | 'entrance'
export interface Point { x: number; y: number }

/** Y position of the student's feet on each floor. */
export const FLOOR_Y: Record<1 | 2 | 3, number> = { 3: 30.2, 2: 63.5, 1: 96.8 }

/** Top of each floor band. */
export const FLOOR_TOP: Record<1 | 2 | 3, number> = { 3: 0, 2: 33.33, 1: 66.66 }

export const DOOR_X = { left: 28, right: 72 }
export const STAIRS = {
  left: { inner: 10.5, outer: 2.5 },
  right: { inner: 89.5, outer: 97.5 },
}

export function spotPoint(spot: Spot, levels: Level[]): Point & { floor: 1 | 2 | 3 } {
  if (spot === 'entrance') return { x: 50, y: FLOOR_Y[1], floor: 1 }
  const l = levels.find((lv) => lv.id === spot)!
  return { x: DOOR_X[l.side], y: FLOOR_Y[l.floor], floor: l.floor }
}

/**
 * Walking route between two spots. Changing floors goes through the
 * nearer stairwell: walk to the bottom of the flight, climb diagonally
 * to the landing, and walk back across the landing if there is another
 * flight to take.
 */
export function routeBetween(from: Spot, to: Spot, levels: Level[]): Point[] {
  const a = spotPoint(from, levels)
  const b = spotPoint(to, levels)
  if (a.floor === b.floor) return [{ x: b.x, y: b.y }]

  const side = Math.abs(a.x - 6) + Math.abs(b.x - 6) <= Math.abs(a.x - 94) + Math.abs(b.x - 94) ? 'left' : 'right'
  const s = STAIRS[side]
  const pts: Point[] = []
  const up = b.floor > a.floor
  let f = a.floor
  while (f !== b.floor) {
    const next = (up ? f + 1 : f - 1) as 1 | 2 | 3
    const lower = up ? f : next
    const upper = up ? next : f
    if (up) {
      pts.push({ x: s.inner, y: FLOOR_Y[lower] })
      pts.push({ x: s.outer, y: FLOOR_Y[upper] })
    } else {
      pts.push({ x: s.outer, y: FLOOR_Y[upper] })
      pts.push({ x: s.inner, y: FLOOR_Y[lower] })
    }
    f = next
  }
  pts.push({ x: b.x, y: b.y })
  return pts
}
