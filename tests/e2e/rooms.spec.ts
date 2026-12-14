/* Playing rooms: answering, Mr. Kevin's lines, searching, and clearing. */
import { expect, test } from '@playwright/test'
import { answerAllQuestions, enterRoom, findDigit, freshStart, searchObject, seedSave } from './helpers'
import { school } from '../../src/data/school'

test('the Classroom: wrong answers, English please, then clear the room', async ({ page }) => {
  await freshStart(page)
  await page.getByRole('button', { name: 'Play' }).click()
  await page.getByRole('button', { name: 'Phoenixes' }).click()
  await enterRoom(page, 'Classroom')

  const input = page.getByPlaceholder('Type it here…')
  // Typing in Russian is not a mistake: Mr. Kevin just asks for English.
  await input.fill('привет')
  await page.getByRole('button', { name: /^Check/ }).click()
  await expect(page.getByText(school.lines.english).first()).toBeVisible()

  // A real wrong answer gets his first-try line.
  await input.fill('banana')
  await page.getByRole('button', { name: /^Check/ }).click()
  await expect(page.getByText(school.lines.wrong).first()).toBeVisible()

  await answerAllQuestions(page)
  // Looking around: the notice board has a joke, the bin holds an excuse note.
  await searchObject(page, 'Notice board')
  await expect(page.getByText('Maths club: every number welcome')).toBeVisible()
  await searchObject(page, 'Recycling bin')
  await expect(page.getByText('Excuse note found!')).toBeVisible()
  await findDigit(page, 'math')
  await page.getByRole('button', { name: 'Back to the hallway' }).click()
  await expect(page.getByRole('button', { name: /^Classroom\. Cleared/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /^E-centre 1\. Unlocked/ })).toBeVisible()
})

// Every other room, each from a save where the rooms before it are cleared.
const order = [
  ['history', 'E-centre 1', ['math']],
  ['library', 'Library', ['math', 'history']],
  ['science', 'Chemistry Lab', ['math', 'history', 'library']],
  ['computer', 'ICT Room', ['math', 'history', 'library', 'science']],
] as const

for (const [id, name, before] of order) {
  test(`${name}: answer all five and find the digit`, async ({ page }) => {
    await seedSave(page, { cleared: [...before] })
    await enterRoom(page, name)
    await answerAllQuestions(page)
    await findDigit(page, id)
    await page.getByRole('button', { name: 'Back to the hallway' }).click()
    await expect(page.getByRole('button', { name: new RegExp(`^${name}\\. Cleared`) })).toBeVisible()
  })
}

test('after the digit you can keep looking for the excuse note, then leave', async ({ page }) => {
  await seedSave(page, { cleared: ['math'] })
  await enterRoom(page, 'E-centre 1')
  await answerAllQuestions(page)
  await findDigit(page, 'history')
  await page.getByRole('button', { name: 'Keep looking around' }).click()
  const look = page.getByRole('region', { name: 'Look for the excuse note' })
  await expect(look).toBeVisible()
  await look.getByRole('button', { name: 'Back to the hallway' }).click()
  await expect(page.getByRole('button', { name: /^E-centre 1\. Cleared/ })).toBeVisible()
})

test('Cafeteria: answer all five and go to the exit keypad', async ({ page }) => {
  await seedSave(page, { cleared: ['math', 'history', 'library', 'science', 'computer'] })
  await enterRoom(page, 'Cafeteria')
  await answerAllQuestions(page)
  await page.getByRole('button', { name: 'Go to the exit keypad' }).click()
  await expect(page.getByLabel('Exit door keypad')).toBeVisible()
})
