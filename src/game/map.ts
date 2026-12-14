/* =========================================================
   School map geometry. All values are percentages of the map
   box, so the map scales to any screen.
   ========================================================= */
import type { Level, LevelId } from './types'

export type HideId = 'hide-1' | 'hide-2' | 'hide-3' | 'bush-1' | 'bush-2' | 'bush-3'
export type HideKind = 'cubbies' | 'locker' | 'cupboard' | 'bush'
export type Spot = LevelId | 'entrance' | HideId
export interface Point { x: number; y: number }

export interface HidePlace {
  id: HideId
  floor: 1 | 2 | 3
  x: number
  name: string
  kind: HideKind
}

/** Where the big potted plants stand: next to the stairs, in front of the window. */
export const BUSH_X = 17.5

/** Two hiding places per floor, for when Mr. Kevin comes your way. */
export const HIDE_PLACES: HidePlace[] = [
  { id: 'hide-1', floor: 1, x: 50, name: 'the shoe cubbies', kind: 'cubbies' },
  { id: 'hide-2', floor: 2, x: 84.25, name: 'the lockers', kind: 'locker' },
  { id: 'hide-3', floor: 3, x: 50, name: 'the cleaning cupboard', kind: 'cupboard' },
  { id: 'bush-1', floor: 1, x: BUSH_X, name: 'the big plant on floor 1', kind: 'bush' },
  { id: 'bush-2', floor: 2, x: BUSH_X, name: 'the big plant on floor 2', kind: 'bush' },
  { id: 'bush-3', floor: 3, x: BUSH_X, name: 'the big plant on floor 3', kind: 'bush' },
]

export const isHideSpot = (s: Spot): s is HideId => s.startsWith('hide-') || s.startsWith('bush-')
export const hidePlace = (id: HideId) => HIDE_PLACES.find((h) => h.id === id)!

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
  if (isHideSpot(spot)) {
    const h = hidePlace(spot)
    return { x: h.x, y: FLOOR_Y[h.floor], floor: h.floor }
  }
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
  return routeXY(spotPoint(from, levels), spotPoint(to, levels))
}

/** The same walking route, between any two points on any floors (Mr. Kevin uses it too). */
export function routeXY(a: { x: number; floor: 1 | 2 | 3 }, b: { x: number; floor: 1 | 2 | 3 }): Point[] {
  if (a.floor === b.floor) return [{ x: b.x, y: FLOOR_Y[b.floor] }]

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
  pts.push({ x: b.x, y: FLOOR_Y[b.floor] })
  return pts
}
