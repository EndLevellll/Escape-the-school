/* =========================================================
   Game state: one reducer, saved to localStorage.
   Components read it with useGame() and change it with dispatch().
   ========================================================= */
import type { HouseId } from '../data/school'
import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { levels, roomQuestions } from '../data/levels'
import type { LevelId, Screen } from './types'
import type { Spot } from './map'

const SAVE_KEY = 'escape-the-school:save:v1'

/* ---------- Mr. Kevin's pursuit tuning ---------- */
export const THREAT = {
  wrongAnswer: 18,
  wrongCode: 25,
  correctAnswer: -12,
  clearRoom: -30,
  afterCaught: 45,
  hidSuccessfully: -30,
  max: 100,
}

export interface GameState {
  screen: Screen
  /** Room the player is inside, or last visited. */
  room: LevelId | null
  /** Where the student stands on the map. */
  spot: Spot
  cleared: LevelId[]
  /** Judge mode: a shorter game, choices on the hardest questions, a slower Mr. Kevin. */
  judge: boolean
  /** Next question index for each room (0–5, or 0–3 in Judge mode). */
  progress: Record<LevelId, number>
  /** 0–100. At 100 Mr. Kevin catches the player. */
  threat: number
  /** Meter is full: Mr. Kevin is coming. The player has a few seconds to hide. */
  hunt: boolean
  caught: boolean
  /** Ids of room objects the player has searched (see hotspots in data/levels.ts). */
  found: string[]
  /** The player's house (see school.houses). */
  house: HouseId | null
  stats: { wrong: number; hints: number; caught: number; hides: number; startedAt: number; finishedAt: number | null }
}

export type Action =
  | { type: 'newGame'; house?: HouseId; judge?: boolean }
  | { type: 'continue' }
  | { type: 'goMap' }
  | { type: 'moveTo'; spot: Spot }
  | { type: 'enterRoom'; id: LevelId }
  | { type: 'correct' }
  | { type: 'wrong' }
  | { type: 'hint' }
  | { type: 'clearRoom' }
  | { type: 'caughtDone' }
  | { type: 'search'; id: string }
  | { type: 'hid' }
  | { type: 'caughtNow' }
  | { type: 'wrongCode' }
  | { type: 'escape' }
  | { type: 'toYard' }
  | { type: 'finish' }
  | { type: 'showReport' }
  | { type: 'reset' }

const emptyProgress = () =>
  Object.fromEntries(levels.map((l) => [l.id, 0])) as Record<LevelId, number>

export function freshState(): GameState {
  return {
    screen: 'start',
    room: null,
    judge: false,
    spot: 'entrance',
    cleared: [],
    progress: emptyProgress(),
    threat: 10,
    hunt: false,
    caught: false,
    found: [],
    house: null,
    stats: { wrong: 0, hints: 0, caught: 0, hides: 0, startedAt: Date.now(), finishedAt: null },
  }
}

const clamp = (n: number) => Math.max(0, Math.min(THREAT.max, n))

function withThreat(s: GameState, delta: number): GameState {
  // Rooms are safe now: the threat only decides how hard Mr. Kevin hunts you in the hallways.
  return { ...s, threat: clamp(s.threat + delta) }
}

function reducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'newGame':
      return { ...freshState(), house: a.house ?? null, judge: a.judge ?? false, screen: 'map' }
    case 'continue':
      return {
        ...s,
        screen: s.stats.finishedAt ? 'report' : s.cleared.includes('cafeteria') ? 'keypad' : 'map',
      }
    case 'goMap':
      return { ...s, screen: 'map' }
    case 'moveTo':
      return { ...s, spot: a.spot }
    case 'enterRoom':
      return { ...s, screen: 'room', room: a.id, spot: a.id }
    case 'correct': {
      if (!s.room) return s
      const total = roomQuestions(levels.find((l) => l.id === s.room)!, s.judge).length
      const next = { ...s.progress, [s.room]: Math.min(total, s.progress[s.room] + 1) }
      return withThreat({ ...s, progress: next }, THREAT.correctAnswer)
    }
    case 'wrong':
      return withThreat({ ...s, stats: { ...s.stats, wrong: s.stats.wrong + 1 } }, THREAT.wrongAnswer)
    case 'hint':
      return { ...s, stats: { ...s.stats, hints: s.stats.hints + 1 } }
    case 'clearRoom': {
      if (!s.room) return s
      const cleared = s.cleared.includes(s.room) ? s.cleared : [...s.cleared, s.room]
      const base = withThreat({ ...s, cleared }, THREAT.clearRoom)
      return { ...base, screen: s.room === 'cafeteria' ? 'keypad' : 'map' }
    }
    case 'caughtDone':
      return { ...s, caught: false, threat: THREAT.afterCaught }
    case 'search':
      return s.found.includes(a.id) ? s : { ...s, found: [...s.found, a.id] }
    case 'hid':
      return { ...withThreat({ ...s, hunt: false }, THREAT.hidSuccessfully), stats: { ...s.stats, hides: s.stats.hides + 1 } }
    case 'caughtNow':
      // Caught in the hallway: he walks you back to the main entrance.
      return s.caught ? s : { ...s, hunt: false, spot: 'entrance', caught: true, stats: { ...s.stats, caught: s.stats.caught + 1 } }
    case 'wrongCode':
      return withThreat({ ...s, stats: { ...s.stats, wrong: s.stats.wrong + 1 } }, THREAT.wrongCode)
    case 'escape':
      return { ...s, screen: 'escape', threat: 0, hunt: false, stats: { ...s.stats, finishedAt: Date.now() } }
    case 'toYard':
      return { ...s, screen: 'yard', hunt: false }
    case 'finish':
      return { ...s, screen: 'report', threat: 0, hunt: false, stats: { ...s.stats, finishedAt: Date.now() } }
    case 'showReport':
      return { ...s, screen: 'report' }
    case 'reset':
      return freshState()
  }
}

function load(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return freshState()
    const saved = JSON.parse(raw) as GameState
    // Always land on the start screen; it offers Continue.
    const fresh = freshState()
    return { ...fresh, ...saved, progress: { ...emptyProgress(), ...saved.progress }, stats: { ...fresh.stats, ...saved.stats }, found: saved.found ?? [], house: saved.house ?? null, screen: 'start', caught: false, hunt: false }
  } catch {
    return freshState()
  }
}

/** True when a save exists with real progress in it. */
export function hasProgress(s: GameState) {
  return s.cleared.length > 0 || Object.values(s.progress).some((n) => n > 0)
}

/** ?unlock=all in the address bar opens every door (for testing). */
const UNLOCK_ALL = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('unlock') === 'all'

export function isUnlocked(s: GameState, id: LevelId) {
  if (UNLOCK_ALL) return true
  const i = levels.findIndex((l) => l.id === id)
  return i === 0 || s.cleared.includes(levels[i - 1].id)
}

/** 0–3: how close Mr. Kevin is. */
export const threatBand = (t: number) => (t < 30 ? 0 : t < 55 ? 1 : t < 80 ? 2 : 3)

const Ctx = createContext<{ state: GameState; dispatch: (a: Action) => void } | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state))
    } catch {
      /* storage blocked (private mode): the game still works, it just won't remember */
    }
  }, [state])
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useGame() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useGame must be used inside <GameProvider>')
  return v
}
