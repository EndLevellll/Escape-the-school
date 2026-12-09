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
  | { kind: 'cipherWheel' }
  | { kind: 'mirrorRay'; angle: number }

export interface Question {
  difficulty: Difficulty
  q: string
  answers: string[]
  hints: [string, string, string]
  lesson: string
  visual?: Visual
  /** Show the question in mirror writing. */
  mirror?: boolean
}

export interface Level {
  id: LevelId
  name: string
  subject: string
  roomNumber: string
  floor: 1 | 2 | 3
  side: 'left' | 'right'
  surface: Surface
  /** Exit-code digit revealed when the room is cleared. null for the cafeteria. */
  digit: number | null
  intro: string
  outro: string
  learned: string
  questions: Question[]
}

export type Screen = 'start' | 'map' | 'room' | 'keypad' | 'escape' | 'report'
