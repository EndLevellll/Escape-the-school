/* Nothing should stick out sideways on any screen size. */
import { expect, test, type Page } from '@playwright/test'
import { enterRoom, freshStart, seedSave } from './helpers'

async function noSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
}

test('start screen fits the screen', async ({ page }) => {
  await freshStart(page)
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()
  await noSidewaysScroll(page)
})

test('school map and a room fit the screen', async ({ page }) => {
  await seedSave(page, { cleared: ['math'] })
  await expect(page.getByRole('button', { name: /^E-centre 1\. Unlocked/ })).toBeVisible()
  await noSidewaysScroll(page)
  await enterRoom(page, 'E-centre 1')
  await expect(page.locator('#q-text')).toBeVisible()
  await noSidewaysScroll(page)
})
