/* The start screen and choosing a house. */
import { expect, test } from '@playwright/test'
import { freshStart, SAVE_KEY } from './helpers'

test.beforeEach(async ({ page }) => {
  await freshStart(page)
})

test('shows the title, the school and the story', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /Escape\s*the School/i })).toBeVisible()
  await expect(page.getByText('Bishkek International School').first()).toBeVisible()
  await expect(page.getByText('You skipped lunch time reflection.')).toBeVisible()
})

test('Play asks for your house, and Escape closes the picker', async ({ page }) => {
  await page.getByRole('button', { name: 'Play' }).click()
  const picker = page.getByRole('dialog', { name: 'Which house are you in?' })
  await expect(picker).toBeVisible()
  for (const house of ['Snow Leopards', 'Phoenixes', 'Piranhas']) {
    await expect(picker.getByRole('button', { name: house })).toBeVisible()
  }
  await page.keyboard.press('Escape')
  await expect(picker).toBeHidden()
})

test('picking a house starts the game and saves the house', async ({ page }) => {
  await page.getByRole('button', { name: 'Play' }).click()
  await page.getByRole('button', { name: 'Piranhas' }).click()
  await expect(page.getByText('Bishkek International School').first()).toBeVisible()
  await expect(page.getByRole('button', { name: /^Classroom\. Unlocked/ })).toBeVisible()
  const save = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), SAVE_KEY)
  expect(save.house).toBe('piranhas')
})
