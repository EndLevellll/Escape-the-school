/* The hallway chase: Mr. Kevin roams the floors. In the open he catches you;
   in a hiding place he walks right past. 'hunt' mode makes him head straight
   for your floor so these tests don't depend on luck. */
import { expect, test } from '@playwright/test'
import { SAVE_KEY, seedSave } from './helpers'

const saved = (page: import('@playwright/test').Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), SAVE_KEY)

test('Mr. Kevin catches you in the open and walks you back to the entrance', async ({ page }) => {
  await seedSave(page, { cleared: ['math'], threat: 100, kevin: 'hunt' })
  await expect(page.getByRole('status').filter({ hasText: 'Footsteps on the stairs' })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole('heading', { name: 'Caught!' })).toBeVisible({ timeout: 25_000 })
  await expect(page.getByText('He walks you back to the main entrance.')).toBeVisible()
  await page.getByRole('button', { name: 'Keep going' }).click()
  await expect(page.getByRole('heading', { name: 'Caught!' })).toBeHidden()
  const save = await saved(page)
  expect(save.stats.caught).toBe(1)
  expect(save.spot).toBe('entrance')
  expect(save.cleared).toEqual(['math'])
})

test('hiding behind the curtains: he walks right past you', async ({ page }) => {
  // start upstairs by the Chemistry Lab, next to the curtains
  await seedSave(page, { cleared: ['math', 'history', 'library'], threat: 100, kevin: 'hunt', spot: 'science' })
  await page.getByRole('button', { name: 'Hide in the curtains' }).click()
  await expect(page.getByRole('button', { name: 'Hiding in the curtains' })).toBeVisible()
  await expect.poll(async () => (await saved(page)).stats.hides, { timeout: 30_000 }).toBeGreaterThanOrEqual(1)
  await expect(page.getByRole('heading', { name: 'Caught!' })).toBeHidden()
  const save = await saved(page)
  expect(save.stats.caught).toBe(0)
  expect(save.threat).toBeLessThan(100)
})

test('hiding in the lost-and-found box: he walks right past you', async ({ page }) => {
  await seedSave(page, { cleared: ['math'], threat: 100, kevin: 'hunt' })
  await page.getByRole('button', { name: 'Hide in the lost-and-found box' }).click()
  await expect(page.getByRole('button', { name: 'Hiding in the lost-and-found box' })).toBeVisible()
  await expect.poll(async () => (await saved(page)).stats.hides, { timeout: 30_000 }).toBeGreaterThanOrEqual(1)
  await expect(page.getByRole('heading', { name: 'Caught!' })).toBeHidden()
  expect((await saved(page)).stats.caught).toBe(0)
})

test('you can leave a hiding place by walking to a door', async ({ page }) => {
  await seedSave(page, { cleared: ['math'] })
  await page.getByRole('button', { name: 'Hide in the big plant' }).click()
  await expect(page.getByRole('button', { name: 'Hiding in the big plant' })).toBeVisible()
  await page.getByRole('button', { name: /^E-centre 1\. Unlocked/ }).click()
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible()
})
