/* =========================================================
   ESCAPE THE SCHOOL — LEVEL DATA
   Source: "Escape the School: Question Bank".

   ✏️  You can edit everything in this file without touching the
   game code. Rules:
   - `answers`: every version you want to accept. Capitals, spaces,
     punctuation and units like "cm" are ignored when checking.
   - `hints`: always three. Hint 1 comes from the Question Bank.
     Hints 2 and 3 were not in the Question Bank (it says "the
     non-coders write hints 2 and 3"), so they were drafted for you.
     Rewrite them freely.
   - `lesson`: shown after a correct answer.
   - `reactions`: Mr. Kevin's comeback when someone types one exact wrong answer.
   - `judgePicks` / `judgeChoices`: the three questions a room asks in the
     short Judge mode, and the four answers to choose from there.
   - `hotspots`: things players can search in the room. One per room
     (kind 'digit') hides the exit-code digit; 'excuse' notes are
     collected and read out in the Reflection Report.
   ========================================================= */

import type { Level, Question } from '../game/types'

export const levels: Level[] = [
  {
    id: 'math',
    name: 'Classroom',
    subject: 'Mathematics',
    roomNumber: '',
    floor: 1,
    side: 'left',
    surface: 'whiteboard',
    digit: 4,
    intro:
      'Mr. Kevin left a note on the whiteboard with number patterns. The last answer is the code that opens the next room.',
    outro: '210: the door code for E-centre 1, the history room. Go!',
    learned: 'Number sequences',
    hotspots: [
      { id: 'math-desk', label: "Teacher's desk drawer", at: [560, 560, 440, 140], kind: 'digit', text: 'Under a pile of marked tests: a sticky note with one big number.' },
      { id: 'math-bin', label: 'Recycling bin', at: [1100, 590, 90, 115], kind: 'excuse', text: '"I was helping a lost calculator find its way home."' },
      { id: 'math-board', label: 'Notice board', at: [1270, 220, 260, 190], kind: 'note', text: '"Maths club: every number welcome. Even the irrational ones."' },
    ],
    judgePicks: [0, 2, 4],
    questions: [
      {
        difficulty: 'Basic',
        q: 'What comes next: 5, 10, 15, 20, ?',
        answers: ['25'],
        hints: [
          'The same amount is added each time.',
          'Example: 2, 4, 6, 8 adds 2 every time, so the next number is 10.',
          'Here the step is +5. What is 20 + 5?',
        ],
        lesson: 'Adding the same number each time makes an arithmetic sequence.',
      },
      {
        difficulty: 'Basic',
        q: 'What comes next: 3, 6, 12, 24, ?',
        answers: ['48'],
        hints: [
          "It isn't adding. Try multiplying.",
          'Example: 2, 4, 8, 16 doubles every time, so the next number is 32.',
          'Each number is doubled. What is 24 × 2?',
        ],
        lesson: 'Multiplying by the same number each time makes a geometric sequence.',
      },
      {
        difficulty: 'Medium',
        q: 'What comes next: 2, 6, 12, 20, 30, ?',
        answers: ['42'],
        hints: [
          'Look at the gaps between the numbers: 4, 6, 8, 10…',
          'Example: 1, 3, 6, 10 has gaps 2, 3, 4, so the next gap is 5 and the next number is 15.',
          'The next gap is 12. What is 30 + 12?',
        ],
        lesson: 'The gaps grow by 2 each time. Each number is n × (n + 1): 1×2, 2×3, 3×4…',
      },
      {
        difficulty: 'Harder',
        q: 'What comes next: 1, 1, 2, 3, 5, 8, ?',
        answers: ['13'],
        hints: [
          'Each number comes from the two numbers before it.',
          'Example: in 1, 3, 4, 7, 11 each number is the sum of the two before it, so the next is 7 + 11 = 18.',
          'Add the last two numbers: 5 + 8 = ?',
        ],
        lesson:
          'This is the Fibonacci sequence. It appears in nature, for example in the spirals of sunflowers and pinecones.',
      },
      {
        difficulty: '11th grade',
        q: 'Find the sum of the first 10 terms of 3, 7, 11, 15, … (The answer is the door code for the next room.)',
        answers: ['210'],
        judgeChoices: ['195', '210', '390', '420'],
        hints: [
          'Use Sₙ = n(a₁ + aₙ) / 2. First find the 10th term.',
          'Example: 2, 4, 6, 8, 10 has 5 terms, so S = 5 × (2 + 10) / 2 = 30.',
          'The 10th term is 3 + 9 × 4 = 39. Now work out 10 × (3 + 39) / 2.',
        ],
        lesson:
          'The 10th term is 3 + 9 × 4 = 39, so S = 10 × (3 + 39) / 2 = 210. The story goes that Gauss found this trick as a schoolboy, adding 1 to 100 in seconds.',
      },
    ],
  },
  {
    id: 'history',
    name: 'E-centre 1',
    subject: 'History',
    roomNumber: '',
    floor: 2,
    side: 'right',
    surface: 'parchment',
    digit: 7,
    intro:
      'Mr. Kevin writes his notes in a secret code from ancient Rome. The first questions teach you the code. The last one uses it.',
    outro: 'The next clue is hidden between the bookshelves. Go to the library.',
    learned: 'The Caesar cipher',
    hotspots: [
      { id: 'hist-vase', label: 'Greek vase replica', at: [366, 222, 64, 90], kind: 'digit', text: 'Rolled up inside the vase: a scrap of papyrus with a number on it.' },
      { id: 'hist-scroll', label: 'World map poster', at: [500, 200, 200, 120], kind: 'excuse', text: '"I was busy conquering Gaul. It took longer than expected."' },
      { id: 'hist-drawer', label: 'Timeline poster', at: [900, 240, 210, 120], kind: 'note', text: 'Pencilled under 1492: "DQVZHU WKH TXHVWLRQV." (Shift back 3.)' },
    ],
    judgePicks: [0, 2, 4],
    questions: [
      {
        difficulty: 'Basic',
        q: 'In which country are the Pyramids of Giza?',
        answers: ['egypt'],
        reactions: [{ match: ['mexico'], line: 'Mexico has pyramids too. But not the ones at Giza.' }],
        hints: [
          'Think of the Nile river.',
          'Its capital city is Cairo, in North Africa. The pharaohs ruled there.',
          'It starts with E and has five letters: E _ _ _ _',
        ],
        lesson: 'The Great Pyramid was built about 4,500 years ago as a tomb for the pharaoh Khufu.',
      },
      {
        difficulty: 'Basic',
        q: 'In what year did World War II end?',
        answers: ['1945'],
        reactions: [{ match: ['1939'], line: 'That is when it STARTED. When did it end?' }, { match: ['1918'], line: 'Wrong world war.' }],
        hints: [
          'It ended in the mid-1940s.',
          'World War II started in 1939 and lasted about six years.',
          'What is 1939 + 6?',
        ],
        lesson: 'WWII ended in 1945, and the United Nations was founded the same year.',
      },
      {
        difficulty: 'Medium',
        q: 'Julius Caesar hid messages by shifting every letter 3 places forward (A→D, B→E). Encode the word CAT.',
        answers: ['fdw'],
        interactive: { kind: 'cipherWheel' },
        reactions: [{ match: ['zxq'], line: 'Wrong direction. Forward three, not back three.' }],
        hints: [
          'C→F. Now do A and T.',
          'Example: DOG becomes GRJ, because D→G, O→R and G→J.',
          'C→F, A→D, T→W. So the answer is F D _',
        ],
        lesson: 'This is the Caesar cipher, one of the oldest known codes. Caesar used it for military messages.',
      },
      {
        difficulty: 'Harder',
        q: 'Decode this city name (shift every letter 3 places back): URPH',
        answers: ['rome'],
        interactive: { kind: 'cipherWheel' },
        reactions: [{ match: ['xusk'], line: 'You shifted forward. This time go BACK three.' }],
        hints: [
          'U→R. Now do the rest.',
          'Example: KHOOR shifted back 3 is HELLO.',
          'U→R, R→O, P→M, H→E. So it is R O _ _',
        ],
        lesson: "Rome was Caesar's city. He was assassinated there in 44 BC.",
      },
      {
        difficulty: '11th grade',
        q: "Which treaties ended the Thirty Years' War in 1648? Mr. Kevin wrote the name in code (shift every letter 3 back):",
        visual: { kind: 'cipherText', text: 'ZHVWSKDOLD' },
        interactive: { kind: 'cipherWheel' },
        reactions: [{ match: ['versailles', 'treaty of versailles'], line: 'Versailles is the wrong war. Try about 270 years earlier.' }],
        answers: ['westphalia', 'peace of westphalia', 'the peace of westphalia', 'treaty of westphalia', 'treaties of westphalia'],
        judgeChoices: ['Versailles', 'Utrecht', 'Westphalia', 'Vienna'],
        hints: [
          'Turn the wheel to +3, then find each coded letter on the INNER ring and read the outer letter above it.',
          'Example: Z on the inner ring sits under W, H sits under E. So it starts W E…',
          'The Peace of W E S T _ _ _ _ _ _',
        ],
        lesson:
          "The Peace of Westphalia (1648) ended the Thirty Years' War in Europe. Historians see it as the start of the modern idea of state sovereignty: each state rules its own territory.",
      },
    ],
  },
  {
    id: 'library',
    name: 'Library',
    subject: 'Literature',
    roomNumber: '',
    floor: 2,
    side: 'left',
    surface: 'book',
    digit: 2,
    intro: 'Mr. Kevin left a poem and a few notes inside a book on the desk.',
    outro: 'Something is bubbling in the science lab…',
    learned: 'Literary devices',
    hotspots: [
      { id: 'lib-book', label: 'A book that sticks out', at: [384, 276, 52, 84], kind: 'digit', text: 'It is hollow! Inside, a bookmark with a number written in fancy ink.' },
      { id: 'lib-lamp', label: 'Beanbag', at: [556, 770, 184, 130], kind: 'excuse', text: '"I sat on a beanbag to read one page. Then it was 3 o\'clock."' },
      { id: 'lib-shelf', label: 'Paper lanterns', at: [566, 96, 308, 100], kind: 'note', text: 'A label on the red one: "Overdue since 1987: How to Avoid Reflection, by Anonymous."' },
    ],
    judgePicks: [0, 2, 4],
    questions: [
      {
        difficulty: 'Basic',
        q: 'Who wrote Romeo and Juliet?',
        answers: ['shakespeare', 'william shakespeare'],
        reactions: [{ match: ['dickens', 'charles dickens'], line: 'Dickens came 200 years later.' }],
        hints: [
          'A famous English playwright from about 400 years ago.',
          'He also wrote Hamlet and Macbeth.',
          'William S _ _ _ _ _ _ _ _ _ _ (think "shake" + "spear")',
        ],
        lesson: 'Shakespeare wrote about 37 plays, and many words we use today first appear in his writing.',
      },
      {
        difficulty: 'Basic',
        q: 'A word that means the same as another word (like big and large) is called a…?',
        answers: ['synonym', 'synonyms', 'a synonym'],
        reactions: [{ match: ['antonym', 'antonyms'], line: 'Opposite. Literally the opposite.' }],
        hints: [
          'The opposite kind is called an antonym.',
          'Example: happy and joyful mean the same thing.',
          'It starts with SYN-, Greek for "together": S Y N _ _ _ _',
        ],
        lesson: 'Synonyms have the same meaning, and antonyms have opposite meanings.',
      },
      {
        difficulty: 'Medium',
        q: 'Find the word hidden in the poem below.',
        interactive: {
          kind: 'acrostic',
          lines: [
            'Behind the shelves the silence grows,',
            'Old pages turn where no wind blows,',
            'On every line a secret hides,',
            'Keep reading till the clue decides.',
          ],
        },
        answers: ['book'],
        hints: [
          'Look at the start of each line, not the end.',
          'Example: "Cats / Are / Teasing": the first letters spell CAT.',
          'The lines start with B, O, O and…?',
        ],
        lesson: 'A poem where the first letters of the lines spell a word is called an acrostic.',
      },
      {
        difficulty: 'Harder',
        q: '"The wind whispered through the trees." Which literary device is this?',
        answers: ['personification'],
        wordBank: ['simile', 'metaphor', 'personification', 'alliteration'],
        reactions: [{ match: ['metaphor', 'simile'], line: 'Close cousin. But who usually whispers?' }, { match: ['onomatopoeia'], line: 'Whisper is a sound word, sure. But wind is not a person.' }],
        hints: [
          'Can wind really whisper? Who usually does that?',
          'Example: "The sun smiled down on us". The sun can\'t really smile.',
          'The word has "person" inside it: P E R S O N _ _ _ _ _ _ _ _ _',
        ],
        lesson: "Personification gives human actions or feelings to things that aren't human.",
      },
      {
        difficulty: '11th grade',
        q: 'In Romeo and Juliet, the audience knows Juliet is only asleep, but Romeo believes she is dead. What is this technique called?',
        answers: ['dramatic irony'],
        wordBank: ['foreshadowing', 'dramatic irony', 'soliloquy', 'cliffhanger'],
        reactions: [{ match: ['irony'], line: 'Yes, irony. WHICH kind?' }, { match: ['foreshadowing'], line: 'Good guess. But the audience KNOWS. Romeo does not.' }],
        hints: [
          "The audience knows something a character doesn't.",
          "Example: in a scary film you see the monster in the cupboard, but the character opening it doesn't.",
          'It is a kind of irony named after drama and theatre: D _ _ _ _ _ _ _ irony.',
        ],
        lesson:
          'Dramatic irony builds tension because the audience watches a character make a mistake they can see coming.',
      },
    ],
  },
  {
    id: 'science',
    name: 'Chemistry Lab',
    subject: 'Chemistry',
    roomNumber: '',
    floor: 3,
    side: 'left',
    surface: 'lockpanel',
    digit: 9,
    intro: 'The chemicals cabinet is locked, and the lock only takes element codes.',
    outro: "In the same pocket: a USB stick labelled 'ICT Room'.",
    learned: 'Moles and element symbols',
    hotspots: [
      { id: 'sci-cabinet', label: 'Lab coat pockets', at: [266, 380, 306, 156], kind: 'digit', text: 'In the pocket of the smallest coat: a folded note with a number on it.' },
      { id: 'sci-goggles', label: 'Sink', at: [160, 616, 210, 160], kind: 'excuse', text: '"My goggles fogged up and I walked the wrong way for 40 minutes."' },
      { id: 'sci-beaker', label: 'DANGER door', at: [1400, 250, 150, 400], kind: 'note', text: 'A sign on the door: "DO NOT DRINK ANYTHING IN HERE. This means you, Kevin."' },
    ],
    judgePicks: [0, 3, 4],
    questions: [
      {
        difficulty: 'Basic',
        q: 'What is the chemical formula of water?',
        answers: ['h2o'],
        reactions: [{ match: ['ho2', 'h2o2'], line: 'That is not water. Please do not drink that.' }],
        hints: [
          '2 hydrogen atoms and 1 oxygen atom.',
          'Example: carbon dioxide is CO2: 1 carbon, 2 oxygen.',
          'H, then the number 2, then O.',
        ],
        lesson: 'One water molecule is 2 hydrogen atoms joined to 1 oxygen atom.',
      },
      {
        difficulty: 'Basic',
        q: 'What is the chemical symbol for gold?',
        answers: ['au'],
        reactions: [{ match: ['ag'], line: 'That is silver. Gold is fancier.' }, { match: ['go', 'gd'], line: 'Not English. Latin. Aurum.' }],
        hints: [
          "It doesn't come from the English word. It comes from Latin.",
          'Example: silver is Ag, from the Latin "argentum".',
          'Gold in Latin is "aurum". Take its first two letters.',
        ],
        lesson: 'Au comes from aurum, the Latin word for gold.',
      },
      {
        difficulty: 'Medium',
        q: "An element's atomic number tells you how many of which particle are in its nucleus?",
        answers: ['protons', 'proton'],
        reactions: [{ match: ['electrons', 'electron'], line: 'Electrons live outside the nucleus.' }, { match: ['neutrons', 'neutron'], line: 'Neutrons change the mass, not the element.' }],
        hints: [
          'They have a positive charge.',
          'Example: carbon has atomic number 6, so every carbon atom has 6 of these.',
          'Its name starts like "positive": P R O T _ _ _',
        ],
        lesson: 'The number of protons decides which element an atom is. Change it and you get a different element.',
      },
      {
        difficulty: 'Harder',
        q: 'The cabinet lock shows 56 – 6 – 8 – 7. The note says: "Mr. Kevin\'s favourite lunch." What is the word?',
        visual: { kind: 'lock', numbers: [56, 6, 8, 7] },
        interactive: { kind: 'lockDials', numbers: [56, 6, 8, 7], symbols: ['H', 'He', 'C', 'N', 'O', 'Na', 'Ca', 'Fe', 'Ba', 'Au'] },
        answers: ['bacon'],
        hints: [
          "These are atomic numbers. Find each element's symbol on the periodic table.",
          'Example: 6 – 8 gives C (carbon) + O (oxygen) = CO.',
          '56 is barium (Ba). Then C, O, N. Ba + C + O + N = ?',
        ],
        lesson: 'Ba (barium, 56) + C (carbon, 6) + O (oxygen, 8) + N (nitrogen, 7) = BaCON. Element symbols can spell words.',
      },
      {
        difficulty: '11th grade',
        q: 'How many moles are in 36 g of water (H₂O)? Use moles = mass ÷ molar mass. (H = 1, O = 16)',
        answers: ['2', 'two'],
        judgeChoices: ['0.5', '2', '18', '36'],
        hints: [
          'First find the molar mass of H₂O.',
          'Example: 48 g of O₂ (molar mass 32 g/mol) is 48 ÷ 32 = 1.5 mol.',
          'The molar mass of H₂O is 18 g/mol. What is 36 ÷ 18?',
        ],
        lesson: 'Molar mass of H₂O = 2 × 1 + 16 = 18 g/mol. Moles = mass ÷ molar mass = 36 ÷ 18 = 2 mol.',
      },
    ],
  },
  {
    id: 'computer',
    name: 'ICT Room',
    subject: 'Computer Science',
    roomNumber: '',
    floor: 3,
    side: 'right',
    surface: 'terminal',
    digit: 5,
    intro: 'The USB stick opens a locked program. To get past it, you need to think like a computer.',
    outro: "The screen flashes: 'I know where you are. Come to the cafeteria. — Mr. Kevin'",
    learned: 'Binary and hexadecimal',
    hotspots: [
      { id: 'comp-printer', label: 'Computer with headphones', at: [1256, 444, 154, 92], kind: 'digit', text: 'You wiggle the mouse. The screen wakes up showing one big number.' },
      { id: 'comp-keyboard', label: 'Old computer', at: [936, 444, 154, 92], kind: 'excuse', text: '"My computer was updating. 1 of 847 updates."' },
      { id: 'comp-monitor', label: 'Browser stickers', at: [990, 180, 600, 120], kind: 'note', text: 'Written tiny under the stickers: "01001011 01000101 01010110 01001001 01001110" (that spells KEVIN).' },
    ],
    judgePicks: [0, 3, 4],
    questions: [
      {
        difficulty: 'Basic',
        q: 'How many bits are in one byte?',
        answers: ['8', 'eight'],
        reactions: [{ match: ['4', 'four'], line: 'That is a nibble. Hungrier.' }],
        hints: [
          "It's a power of 2, between 5 and 10.",
          'Example: half a byte is called a nibble, and it has 4 bits.',
          'Double the nibble: 4 × 2 = ?',
        ],
        lesson: 'A bit is a single 1 or 0, and 8 bits make a byte, enough to store one letter.',
      },
      {
        difficulty: 'Basic',
        q: 'What does "www" stand for in a web address?',
        answers: ['world wide web'],
        hints: [
          'Three words, each starting with W.',
          'Example: "URL" stands for Uniform Resource Locator.',
          'World W _ _ _ W _ _',
        ],
        lesson: 'Tim Berners-Lee proposed the World Wide Web in 1989.',
      },
      {
        difficulty: 'Medium',
        q: 'Four light bulbs: ON, OFF, ON, ON. Each bulb is worth 8, 4, 2, 1. What number do they show?',
        visual: { kind: 'bulbs', states: [true, false, true, true], values: [8, 4, 2, 1] },
        answers: ['11', 'eleven'],
        hints: [
          'Add the values of the bulbs that are ON.',
          'Example: ON, ON, OFF, OFF = 8 + 4 = 12.',
          'The ON bulbs are worth 8, 2 and 1. Add them.',
        ],
        lesson: 'This is binary. 1011 = 8 + 2 + 1 = 11. Computers store all their numbers this way.',
      },
      {
        difficulty: 'Harder',
        q: 'Write the number 25 in binary.',
        interactive: { kind: 'bulbToggle', values: [16, 8, 4, 2, 1] },
        answers: ['11001'],
        hints: [
          'The place values are 16, 8, 4, 2, 1. Which ones add up to 25?',
          'Example: 13 = 8 + 4 + 1, so 13 in binary is 1101.',
          '25 = 16 + 8 + 1. Write 1 under 16, 8 and 1, and 0 under 4 and 2: 1 1 0 _ _',
        ],
        lesson: "25 = 16 + 8 + 1, so it's 11001.",
      },
      {
        difficulty: '11th grade',
        q: 'What is the hexadecimal number FF in decimal? (In hex, A–F mean 10–15.)',
        interactive: { kind: 'hexDials' },
        answers: ['255'],
        judgeChoices: ['30', '165', '255', '256'],
        reactions: [{ match: ['1515'], line: 'Hex is not two numbers glued together.' }, { match: ['256'], line: 'Off by one. Count from zero.' }],
        hints: [
          'In hex, A=10 … F=15, and each place is worth 16 times the one to its right.',
          'Example: hex 1A = 1 × 16 + 10 = 26.',
          'F = 15, so FF = 15 × 16 + 15 = ?',
        ],
        lesson:
          "FF = 15 × 16 + 15 = 255, the biggest number one byte can hold. That's why web colours run from 00 to FF: #FF0000 is pure red.",
      },
    ],
  },
  {
    id: 'cafeteria',
    name: 'Cafeteria',
    subject: 'Physics',
    roomNumber: '',
    floor: 1,
    side: 'right',
    surface: 'mirror',
    digit: null,
    intro:
      'Mr. Kevin is waiting at the cafeteria table where lunch time reflection should have happened. He blocks the exit and asks five questions about reflection and motion.',
    outro: 'Mr. Kevin points at the keypad on the exit door.',
    learned: 'Laws of reflection and motion',
    hotspots: [],
    judgePicks: [0, 1, 4],
    questions: [
      {
        difficulty: 'Basic',
        q: 'What is the unit of force?',
        answers: ['newton', 'newtons', 'n'],
        reactions: [{ match: ['joule', 'joules', 'j'], line: 'Joules measure energy, not force.' }, { match: ['kg', 'kilogram'], line: 'That is mass. Force is named after a person.' }],
        hints: [
          "It's named after the scientist who described gravity.",
          'Example: a small apple weighs about 1 of this unit.',
          'Isaac N _ _ _ _ _',
        ],
        lesson: 'Force is measured in newtons, named after Isaac Newton.',
      },
      {
        difficulty: 'Basic',
        q: 'Light hits a flat mirror at 35° from the normal. At what angle does it reflect?',
        answers: ['35'],
        visual: { kind: 'mirrorRay', angle: 35 },
        hints: [
          'Light bounces off a mirror the same way a ball bounces off a wall.',
          'Example: a ray at 50° from the normal reflects at 50°.',
          'Angle in = angle out. The angle in is 35°.',
        ],
        lesson:
          'The law of reflection: the angle in equals the angle out, both measured from the normal (the line at 90° to the mirror).',
      },
      {
        difficulty: 'Medium',
        q: 'A bus travels 120 km in 2 hours. What is its average speed in km/h?',
        answers: ['60'],
        hints: [
          'Speed = distance ÷ time.',
          'Example: 100 km in 4 hours is 100 ÷ 4 = 25 km/h.',
          'What is 120 ÷ 2?',
        ],
        lesson: '120 ÷ 2 = 60 km/h.',
      },
      {
        difficulty: 'Harder',
        q: 'A 5 kg cart speeds up from 0 to 12 m/s in 3 seconds. What force (in N) pushes it?',
        answers: ['20'],
        reactions: [{ match: ['60'], line: 'You used the speed, not the acceleration. How fast does the speed change each second?' }],
        hints: [
          "Two steps: first the acceleration (change in speed ÷ time), then Newton's second law, F = m × a.",
          'Example: 0 to 6 m/s in 2 s is 3 m/s². A 2 kg cart then needs 2 × 3 = 6 N.',
          'Acceleration = 12 ÷ 3 = 4 m/s². Now F = 5 × 4 = ?',
        ],
        lesson: 'a = 12 ÷ 3 = 4 m/s², so F = 5 × 4 = 20 N. More mass or more acceleration needs more force.',
      },
      {
        difficulty: '11th grade',
        q: 'An object is 30 cm in front of a concave mirror with a focal length of 10 cm. How far from the mirror is the image, in cm? Use 1/f = 1/dₒ + 1/dᵢ.',
        mirror: true,
        interactive: { kind: 'pocketMirror' },
        answers: ['15'],
        judgeChoices: ['7.5', '15', '20', '40'],
        reactions: [{ match: ['7.5', '7,5'], line: 'You added the fractions. Subtract: 1/10 minus 1/30.' }],
        hints: [
          'Put in what you know: 1/10 = 1/30 + 1/dᵢ, then get 1/dᵢ on its own.',
          'Example: f = 10 and dₒ = 20 gives 1/dᵢ = 1/10 − 1/20 = 1/20, so dᵢ = 20 cm.',
          '1/dᵢ = 1/10 − 1/30 = 2/30 = 1/15. So dᵢ = ?',
        ],
        lesson:
          '1/dᵢ = 1/10 − 1/30 = 2/30, so dᵢ = 15 cm. Concave mirrors are used in car headlights and telescopes.',
      },
    ],
  },
]

/** The questions a room asks: all five, or in Judge mode three, with choices on the hardest. */
export function roomQuestions(level: Level, judge: boolean): Question[] {
  if (!judge) return level.questions
  return level.judgePicks.map((i) => {
    const q = level.questions[i]
    return { ...q, wordBank: q.wordBank ?? q.judgeChoices }
  })
}

/** The five-digit code on the exit door. Built from the digits above: 4-7-2-9-5. */
export const EXIT_CODE = levels
  .map((l) => l.digit)
  .filter((d): d is number => d !== null)
  .join('')
