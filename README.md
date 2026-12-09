# Escape the School

An educational escape-room game. You skipped lunch time reflection, Mr. Kevin has locked the school, and you have to clear five rooms (Math, History, Literature, Chemistry, Computer Science) and beat him in the cafeteria (Physics) to escape.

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

## Mr. Kevin's chase

The footprints meter (0–100) goes up by 18 for each wrong answer and 25 for a wrong exit code, and down by 12 for each correct answer and 30 for each cleared room. The closer it is to full, the closer Mr. Kevin's floor is to yours on the map. At 100 he catches you; you keep your progress and he backs off. Tune the numbers in `THREAT` in `src/game/state.tsx`.

## Saving

Progress saves in the browser (localStorage), so refreshing doesn't reset the game. The restart button in the top bar starts over.
