export type LevelId = 'math' | 'history' | 'library' | 'science' | 'computer' | 'cafeteria'

export type Difficulty = 'Basic' | 'Medium' | 'Harder' | '11th grade'

/** The in-world object a room's questions are written on. */
export type Surface = 'whiteboard' | 'parchment' | 'book' | 'lockpanel' | 'terminal' | 'mirror'

/** Optional picture shown with a question. */
export type Visual =
  | { kind: 'poem'; lines: string[] }
  | { kind: 'bulbs'; states: boolean[]; values: number[] }
  | { kind: 'lock'; numbers: number[] }
  | { kind: 'cipherText'; text: string }
  | { kind: 'mirrorRay'; angle: number }

/**
 * Hands-on puzzles: the player works the answer out by doing something
 * instead of (or as well as) typing.
 * - cipherWheel: turn a Caesar wheel to see the shifted alphabet
 * - bulbToggle: click bulbs on/off; fills the answer with the binary number
 * - acrostic: tap the first letter of each poem line; fills the answer
 * - lockDials: turn dials to element symbols; fills the answer
 * - pocketMirror: hold a mirror up to backwards writing to read it
 * - hexDials: set a two-digit hex number and watch it add up in decimal
 */
export type Interactive =
  | { kind: 'cipherWheel'; startShift?: number }
  | { kind: 'bulbToggle'; values: number[] }
  | { kind: 'acrostic'; lines: string[] }
  | { kind: 'lockDials'; numbers: number[]; symbols: string[] }
  | { kind: 'pocketMirror' }
  | { kind: 'hexDials' }

/** Mr. Kevin's comeback when the player types this exact wrong answer. */
export interface Reaction {
  /** Wrong answers that trigger the line (matched like answers: case/spaces ignored). */
  match: string[]
  line: string
}

export interface Question {
  difficulty: Difficulty
  q: string
  answers: string[]
  hints: [string, string, string]
  lesson: string
  visual?: Visual
  interactive?: Interactive
  reactions?: Reaction[]
  /** Show the question in mirror writing. */
  mirror?: boolean
  /** Words to choose from, shown under the question; clicking one puts it in the answer box. */
  wordBank?: string[]
  /** Judge mode only: four answers to choose from (the right one must be in `answers`). */
  judgeChoices?: string[]
}

/** Something drawn in a room that the player can click while looking around. */
export interface Hotspot {
  id: string
  /** What it is, e.g. "Teacher's desk drawer". */
  label: string
  /** Where it is drawn in the room picture: [x, y, width, height] in the 1600x900 scene. */
  at: [number, number, number, number]
  /**
   * digit   – the room's exit-code digit (can only be found after the 5 questions)
   * excuse  – a collectible excuse note, read out in the Reflection Report
   * note    – a funny note or clue, just for fun
   * empty   – nothing (with a line of flavour text)
   */
  kind: 'digit' | 'excuse' | 'note' | 'empty'
  text: string
}

export interface Level {
  id: LevelId
  name: string
  subject: string
  roomNumber: string
  floor: 1 | 2 | 3
  side: 'left' | 'right'
  surface: Surface
  /** Exit-code digit hidden in the room. null for the cafeteria. */
  digit: number | null
  intro: string
  outro: string
  learned: string
  questions: Question[]
  /** Judge mode asks only these questions (numbers count from 0). */
  judgePicks: number[]
  hotspots: Hotspot[]
}

export type Screen = 'start' | 'map' | 'room' | 'keypad' | 'yard' | 'escape' | 'report'
