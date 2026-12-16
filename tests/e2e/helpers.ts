/* Shared helpers: start from a clean save, seed a save, and answer questions
   using the game's own question bank (so tests never go out of date). */
import { expect, type Page } from '@playwright/test'
import { levels } from '../../src/data/levels'
import type { LevelId } from '../../src/game/types'

export const SAVE_KEY = 'escape-the-school:save:v1'
export const EXIT_CODE = levels.map((l) => l.digit).filter((d) => d !== null).join('')

const allQuestions = levels.flatMap((l) => l.questions)

/** The first accepted answer for the question whose text is shown. */
export function answerFor(shownText: string): string {
  const text = shownText.replace(/\s+/g, ' ').trim()
  const match = allQuestions
    .filter((q) => text.includes(q.q.replace(/\s+/g, ' ').trim()))
    .sort((a, b) => b.q.length - a.q.length)[0]
  if (!match) throw new Error(`No question in the bank matches: "${text}"`)
  return match.answers[0]
}

/** Open the game with no save and the sound muted. */
export async function freshStart(page: Page) {
  await page.goto('/')
  await page.evaluate((key) => {
    localStorage.removeItem(key)
    localStorage.setItem('escape-the-school:muted', '1')
    localStorage.setItem('escape-the-school:kevin', 'calm')
  }, SAVE_KEY)
  await page.reload()
}

/** 'calm': Mr. Kevin roams but can't catch you (most tests). 'hunt': he always heads straight for you. */
type KevinMode = 'calm' | 'hunt'
type SaveSeed = { cleared: LevelId[]; house?: string | null; threat?: number; kevin?: KevinMode; spot?: string }

/** Start from a save where these rooms are already cleared. */
export async function seedSave(page: Page, { cleared, house = 'snow-leopards', threat = 10, kevin = 'calm', spot = 'entrance' }: SaveSeed) {
  const progress = Object.fromEntries(levels.map((l) => [l.id, cleared.includes(l.id) ? 5 : 0]))
  const found = levels.filter((l) => cleared.includes(l.id)).flatMap((l) => l.hotspots.filter((h) => h.kind === 'digit').map((h) => h.id))
  const save = {
    screen: 'start', room: null, spot, cleared, progress, threat, hunt: false, caught: false, found, house,
    stats: { wrong: 0, hints: 0, caught: 0, hides: 0, startedAt: Date.now(), finishedAt: null },
  }
  await page.goto('/')
  await page.evaluate(([key, value, mode]) => {
    localStorage.setItem(key, value)
    localStorage.setItem('escape-the-school:muted', '1')
    localStorage.setItem('escape-the-school:kevin', mode)
  }, [SAVE_KEY, JSON.stringify(save), kevin] as const)
  await page.reload()
  await page.getByRole('button', { name: 'Continue' }).click()
}

/** Walk to a room's door on the map and go in. */
export async function enterRoom(page: Page, name: string) {
  await page.getByRole('button', { name: new RegExp(`^${name}\\. (Unlocked|Cleared)`) }).click()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
}

/** Wait until exactly one question is on screen and it is not `previous`. */
async function currentQuestion(page: Page, selector: string, previous: string | null) {
  let text = ''
  await expect
    .poll(async () => {
      const all = await page.locator(selector).allTextContents()
      text = all.length === 1 ? all[0] : ''
      return text !== '' && text !== previous
    })
    .toBe(true)
  return text
}

/** Answer every remaining question in the room correctly. */
export async function answerAllQuestions(page: Page, onQuestion?: (n: number) => Promise<void>) {
  let previous: string | null = null
  for (let i = 0; i < 5; i++) {
    previous = await currentQuestion(page, '#q-text', previous)
    await onQuestion?.(i + 1)
    await page.getByPlaceholder('Type it here…').fill(answerFor(previous))
    await page.getByRole('button', { name: /^Check/ }).click()
    const next = page.getByRole('button', { name: /^(Next question|Finish the room)$/ })
    const last = (await next.textContent())?.includes('Finish')
    await next.click()
    if (last) return
  }
}

/** Answer the Yard Escape's quick question that is on screen now. */
export async function answerYardQuestion(page: Page, previous: string | null) {
  const text = await currentQuestion(page, '[data-yard-question]', previous)
  await page.getByLabel('Your answer').fill(answerFor(text))
  await page.getByLabel('Your answer').press('Enter')
  return text
}

/** Search one object in the look-around view, the way a keyboard player would (Tab to it, press Enter). */
export async function searchObject(page: Page, label: string) {
  await expect(page.getByRole('heading', { name: 'Find the exit-code digit' })).toBeVisible()
  const spot = page.getByRole('button', { name: label, exact: true })
  await spot.focus()
  await spot.press('Enter')
}

/** Look around the room for the object that hides the exit-code digit, and check the digit. */
export async function findDigit(page: Page, id: LevelId) {
  const level = levels.find((l) => l.id === id)!
  const spot = level.hotspots.find((h) => h.kind === 'digit')!
  await searchObject(page, spot.label)
  await expect(page.getByLabel(`Exit code digit ${level.digit}`)).toBeVisible()
}

export { levels }
