import { expect, test } from '@playwright/test'
import { seedSave } from './helpers'
import type { LevelId } from '../../src/game/types'
import type { Page } from '@playwright/test'

/** Go straight to one question of a room. */
async function openQuestion(page: Page, cleared: LevelId[], id: LevelId, name: string, done: number) {
  await seedSave(page, { cleared, spot: id })
  await page.evaluate(([room, n]) => {
    const key = 'escape-the-school:save:v1'
    const save = JSON.parse(localStorage.getItem(key)!)
    save.progress[room] = n
    localStorage.setItem(key, JSON.stringify(save))
  }, [id, done] as const)
  await page.reload()
  await page.getByRole('button', { name: 'Continue' }).click()
  // no intro card when you come back to a half-finished room
  await page.getByRole('button', { name: new RegExp(`^${name}\\. Unlocked`) }).click()
}

test('word bank: picking a word fills the box and stays readable', async ({ page }) => {
  await openQuestion(page, ['math', 'history'], 'library', 'Library', 3)
  const word = page.getByRole('button', { name: 'personification' })
  await word.click()
  await expect(page.getByRole('textbox')).toHaveValue('personification')
  await expect(word).toHaveCSS('color', 'rgb(255, 255, 255)')
  await expect(word).toHaveCSS('background-color', 'rgb(124, 33, 40)')
})

test('chemistry dials spell the word without touching the answer box', async ({ page }) => {
  await openQuestion(page, ['math', 'history', 'library'], 'science', 'Chemistry Lab', 3)
  for (const [dial, turns] of [[1, 8], [2, 2], [3, 4], [4, 3]]) {
    for (let i = 0; i < turns; i++) await page.getByRole('button', { name: `Dial ${dial} down` }).click()
  }
  await expect(page.getByText('The dials spell: BaCON')).toBeVisible()
  const box = page.getByRole('textbox')
  await expect(box).toHaveValue('')
  await box.fill('bacon')
  await box.press('Enter')
  await expect(page.getByText('Lesson card')).toBeVisible()
})
