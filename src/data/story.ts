/* Story text and Mr. Kevin's lines. Edit freely.
   School-specific things (catchphrases, reflection time, voice clips) live in school.ts. */
import { school } from './school'

export const story = {
  title: 'Escape the School',
  intro: [
    'You skipped lunch time reflection.',
    'Mr. Kevin is NOT happy.',
    "The school is locked, and he's looking for you. Solve the puzzles, unlock the classrooms, and find your way out before he catches you.",
  ],
  reportQuote: 'You skipped lunch time reflection, but look what you learned today…',
  escapeLine: '…Fine. That was actually impressive.',
}

/** Said when Mr. Kevin pops up after wrong answers. Picked at random. */
/** Things Mr. Kevin says to himself while he patrols the hallways. */
export const kevinWalkLines = [
  'Give me your phone.',
  'Double lunch time reflection!',
  "Mr. Anton would've killed you.",
  'English B is the best subject.',
]

export const kevinTaunts = [
  'I can hear you guessing.',
  `Reflection was at ${school.reflectionTime}. Just saying.`,
  'Wrong answers echo in empty hallways.',
  'Closer…',
  'Is that a calculator I hear?',
  'Try a hint. I would.',
  ...school.catchphrases,
]

/** Extra lines once Mr. Kevin knows the player's house. */
export function houseTaunts(house: string) {
  return [
    `That's a house point off for the ${house}.`,
    `The ${house} are counting on you. Apparently.`,
    `I'll be telling the ${house} about this.`,
  ]
}

/** Said when Mr. Kevin catches the player. */
export const caughtLines = [
  `${school.lines.tooManyWrong} …To the main entrance with you. Now.`,
  "Caught you! Do you want to go to Mr. Nurbek's lunchtime reflection? No? Then get back to work.",
  'Caught you in the hallway! …Go on, then. Back to class.',
  'Found you. I’ll pretend I didn’t. This time.',
  'Aha! …Okay, you look busy learning. Carry on.',
]

/** Shown on the map as Mr. Kevin gets closer. Index = threat band 0–3. */
export const pursuitLabels = ['Strolling', 'On patrol', 'Searching the halls', 'Hunting you']

/** Endings: picked on the Reflection Report from how the escape went. */
export const endings = [
  {
    min: 90,
    grade: 'A+',
    title: 'Escape artist',
    kevin: "I've been teaching for years and nobody has ever done that. Don't tell anyone I said this, but… brilliant.",
  },
  {
    min: 70,
    grade: 'A',
    title: 'Clever escapee',
    kevin: 'You skipped lunch time reflection, but look what you learned today…',
  },
  {
    min: 45,
    grade: 'B',
    title: 'Determined survivor',
    kevin: 'Plenty of guessing, plenty of hints. But you got out. That counts.',
  },
  {
    min: 0,
    grade: 'C',
    title: 'Professional excuse-maker',
    kevin: `See you at ${school.reflectionTime} tomorrow. Bring the excuses. I'm collecting them.`,
  },
]

/** Score 0–100 from the run's stats. Fewer wrong guesses, hints and catches = higher. */
export function escapeScore(stats: { wrong: number; hints: number; caught: number }) {
  return Math.max(0, Math.min(100, 100 - stats.wrong * 3 - stats.hints * 2 - stats.caught * 10))
}

/** What Mr. Kevin says as you walk into each room (a different line each time). */
export const roomStartLines: Record<string, string> = {
  math: "Phones away. Let's begin.",
  history: 'History repeats itself. Your mistakes better not.',
  library: 'Quiet, please. This is a library. Whisper your answers.',
  science: 'Goggles on. Nothing in here is a snack.',
  computer: 'No, you may not check your messages first.',
  cafeteria: 'Sit. Lunch is over. Reflection is not.',
}
