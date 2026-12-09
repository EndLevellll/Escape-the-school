/* Story text and Mr. Kevin's lines. Edit freely. */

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
export const kevinTaunts = [
  'I can hear you guessing.',
  'Reflection was at 12:30. Just saying.',
  'Wrong answers echo in empty hallways.',
  'Closer…',
  'Is that a calculator I hear?',
  'Try a hint. I would.',
]

/** Said when Mr. Kevin catches the player. */
export const caughtLines = [
  'Caught you! …Go on, then. Finish the question.',
  'Found you. I’ll pretend I didn’t. This time.',
  'Aha! …Okay, you look busy learning. Carry on.',
]

/** Shown on the map as Mr. Kevin gets closer. Index = threat band 0–3. */
export const pursuitLabels = ['Far away', 'Footsteps upstairs', 'In the hallway', 'Right behind you']
