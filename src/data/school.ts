/* =========================================================
   YOUR SCHOOL — edit this file to make the game yours.
   Everything here is optional; leave a list empty to use the defaults.
   ========================================================= */

export const school = {
  /** Shown on the Reflection Report, e.g. "Riverside International School". Leave '' to hide. */
  name: '',
  /** When lunch time reflection starts. */
  reflectionTime: '12:30',
  /** Where reflection happens, e.g. "Room 112". */
  reflectionRoom: 'the reflection room',

  /**
   * Things Mr. Kevin really says. They are mixed into his taunts.
   * Example: ['Eyes on me.', 'We do not run in the corridors.']
   */
  catchphrases: [] as string[],

  /**
   * Recorded voice clips (only with Mr. Kevin's permission!).
   * Put the audio files in the folder public/voice/ and list them here,
   * e.g. ['caught-1.m4a', 'taunt-1.m4a'].
   * - caught: plays when he catches you
   * - taunts: plays sometimes when he peeks in after a wrong answer
   * - escape: plays when you escape
   */
  voice: {
    caught: [] as string[],
    taunts: [] as string[],
    escape: [] as string[],
  },
}
