# Escape the School

An educational escape-room game. You skipped lunch time reflection, Mr. Kevin has locked the school, and you have to clear five rooms (Math, History, Literature, Chemistry, Computer Science) and beat him in the cafeteria (Physics) to escape.

**▶ Play it: https://endlevellll.github.io/Escape-the-school/**

Built with React, TypeScript, Tailwind CSS 4, Motion (Framer Motion) and Lucide icons, on Vite.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

- `npm run build` makes a production copy in `dist/` (works on GitHub Pages: paths are relative).
- Add `?unlock=all` to the address to open every door while testing.

## Edit the questions (no coding needed)

Everything players read is in **`src/data/`**:

| File | What's in it |
|---|---|
| `src/data/levels.ts` | All 6 rooms: questions, accepted answers, 3 hints each, lesson cards, story text, exit-code digits |
| `src/data/story.ts` | Start-screen story, Mr. Kevin's taunts and "caught" lines, the Reflection Report quote |

Rules for `answers`: list every version you want to accept. Capitals, spaces and punctuation are ignored, and numbers also accept units ("60 km/h", "15cm").

Hints 2 and 3 were not in the Question Bank document, so they were drafted. Rewrite them freely.

## Where things live

```
src/
  data/         questions and story text (edit these)
  game/         game logic: state + saving, answer checking, map routes, sound, motion tokens
  pages/        one file per screen: start, school map, room, keypad, escape, report
  components/
    characters/ Mr. Kevin and the student (SVG drawings)
    school/     map artwork and doors
    room/       question surfaces, answer card + hints, Kevin's appearances
    hud/        top bar: rooms cleared, exit code, pursuit meter
    ui/         dialog and sound button
  styles/       colours, fonts, textures (theme.css)
  assets/reference/  the photo Mr. Kevin's drawing is based on
```

## Make it your school

Open `src/data/school.ts` to add your school's name, the reflection time and room, Mr. Kevin's real catchphrases, and recorded voice clips (put audio files in `public/voice/` and list them there; only with his permission).

## What's in each room

- **Five questions** with three hints each. Some are hands-on: a Caesar cipher wheel (History), tapping poem letters (Library), lock dials (Science), light bulbs (Computer Lab) and a pocket mirror (Cafeteria).
- **Mr. Kevin's comebacks**: type a common wrong answer and he has a line for it (`reactions` in `levels.ts`).
- **Judge mode**: pick it when you start a new game. It is a shorter run (about 10 minutes) with three questions per room, answers to choose from on the 11th-grade ones, and a slower Mr. Kevin.
- **Look around the room**: after the five questions you see the room in first person. Drag (or use the arrows) to look around with your flashlight and click the object that hides the exit-code digit. Each room also hides one excuse note; other objects just have a joke.

## The Yard Escape (final level)

After the exit code, the door opens onto the balcony of the real BIS yard (drawn from photos). Run down the outdoor stairs, choose the wooden walkway (two questions, wrong answers cost less) or the slide (one question, wrong answers cost more), then answer one more to score a basket and open the gate. Questions come from every room. Code: `src/pages/YardPage.tsx`, scene: `src/components/scenes/YardScene.tsx`.

## Mr. Kevin's chase

The footprints meter (0–100) goes up by 18 for each wrong answer and 25 for a wrong exit code, and down by 12 for each correct answer and 30 for each cleared room. Rooms are safe; the hallways are not. Mr. Kevin roams all three floors on the map, and the fuller the meter, the faster he walks and the more often he heads for your floor (you get a "Footsteps on the stairs" warning first). If he reaches you in the open, he catches you and walks you back to the main entrance (you keep your progress). Each floor has one hiding place, each different: floor 1 a lost-and-found box (your eyes peer out of the handle hole), floor 2 a big potted plant (eyes between the leaves), floor 3 the curtains (your shoes stick out underneath). Hide there and he walks right past, and the meter drops. Tune the numbers in `THREAT` in `src/game/state.tsx` and `KEVIN_SPEED` / `HUNT_CHANCE` in `src/pages/SchoolMap.tsx`.

## Endings

The Reflection Report gives a grade (A+, A, B or C) and a different Mr. Kevin line based on wrong guesses, hints and catches, and reads out the excuse notes you found. Edit them in `endings` in `src/data/story.ts`.

## Saving

Progress saves in the browser (localStorage), so refreshing doesn't reset the game. The restart button in the top bar starts over.

## Automatic tests

The game has browser tests that play it from start to finish: picking a house, every room, Mr. Kevin's lines, the exit keypad, both Yard Escape routes and the Reflection Report. They run on a desktop screen and a phone screen.

```bash
npx playwright install chromium   # once
npm run test:e2e                   # run all tests
npm run test:e2e:report            # open the last results
```

GitHub runs them on every push. The game is only published if they all pass.
