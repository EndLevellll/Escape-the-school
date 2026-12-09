/* =========================================================
   YOUR SCHOOL — edit this file to make the game yours.
   Everything here is optional; leave a list empty to use the defaults.
   ========================================================= */

export const school = {
  /** Shown on the Reflection Report, e.g. "Riverside International School". Leave '' to hide. */
  name: 'Bishkek International School',
  /** Short name for small signs. */
  shortName: 'BIS',
  /** When lunch time reflection starts. */
  reflectionTime: '12:30',
  /** Where reflection happens, e.g. "Room 112". */
  reflectionRoom: 'the reflection room',

  /**
   * Things Mr. Kevin really says. They are mixed into his taunts.
   * Example: ['Eyes on me.', 'We do not run in the corridors.']
   */
  catchphrases: ["Do you want to go to Mr. Nurbek's lunchtime reflection?"] as string[],

  /** Mr. Kevin's lines for particular moments in the game. */
  lines: {
    /** Start of every room. */
    levelStart: "Phones away. Let's begin.",
    /** First wrong answer on a question. */
    wrong: 'Are you sure about that?',
    /** First hint opened on a question. */
    hint: 'Think. I know you can.',
    /** Third wrong answer on the same question, and when he catches you. */
    tooManyWrong: "We'll talk about this at reflection.",
    /** Room cleared. */
    levelCleared: 'Not bad. Not bad at all.',
    /** Answer typed in Russian or Kyrgyz (Cyrillic letters). */
    english: 'English please!',
  },

  /**
   * Recorded voice clips (only with Mr. Kevin's permission!).
   * Put the audio files in the folder public/voice/ and list them here,
   * e.g. ['caught-1.m4a', 'taunt-1.m4a'].
   * - caught: plays when he catches you
   * - taunts: plays sometimes when he peeks in after a wrong answer
   * - escape: plays when you escape
   */
  /** The school's houses. The player picks one at the start. */
  houses: [
    { id: 'snow-leopards', name: 'Snow Leopards', color: '#7fa6cf', icon: 'paw' },
    { id: 'phoenixes', name: 'Phoenixes', color: '#e4572e', icon: 'flame' },
    { id: 'piranhas', name: 'Piranhas', color: '#2fa37a', icon: 'fish' },
  ] as const,
  voice: {
    caught: [] as string[],
    taunts: [] as string[],
    escape: [] as string[],
  },
}

export type HouseId = (typeof school.houses)[number]['id']

export function houseName(id: HouseId | null) {
  return school.houses.find((h) => h.id === id)?.name ?? null
}
