/* The exit keypad, the Yard Escape (both routes), and the Reflection Report. */
import { expect, test, type Page } from '@playwright/test'
import { answerYardQuestion, EXIT_CODE, levels, seedSave } from './helpers'

const ALL = levels.map((l) => l.id)

async function typeCode(page: Page, code: string) {
  const keypad = page.getByLabel('Exit door keypad')
  for (const d of code) await keypad.getByRole('button', { name: d, exact: true }).click()
  await keypad.getByRole('button', { name: 'Open the door' }).click()
}

test('Enter opens the door even after clicking the keypad buttons', async ({ page }) => {
  await seedSave(page, { cleared: [...ALL] })
  const keypad = page.getByLabel('Exit door keypad')
  for (const d of EXIT_CODE) await keypad.getByRole('button', { name: d, exact: true }).click()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Run!' })).toBeVisible()
})

test('a wrong exit code keeps the door shut', async ({ page }) => {
  await seedSave(page, { cleared: [...ALL] })
  await typeCode(page, '00000')
  await expect(page.getByLabel('Exit door keypad')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Run!' })).toHaveCount(0)
})

for (const route of ['The slide', 'The wooden walkway'] as const) {
  test(`escape over ${route.toLowerCase()} and read the report`, async ({ page }) => {
    await seedSave(page, { cleared: [...ALL], house: 'phoenixes' })
    await typeCode(page, EXIT_CODE)
    await page.getByRole('button', { name: 'Run!' }).click()
    await page.getByRole('button', { name: new RegExp(route) }).click()

    // the slide has one question, the walkway two; then one more to shoot the basket
    const questions = route === 'The slide' ? 2 : 3
    let previous: string | null = null
    for (let i = 0; i < questions; i++) previous = await answerYardQuestion(page, previous)

    await expect(page.getByText('You escaped!').first()).toBeVisible({ timeout: 20_000 })
    // out through the gate: the escape scene, then the report
    await page.getByRole('button', { name: 'Run out through the gate' }).click({ timeout: 20_000 })
    await page.getByRole('button', { name: 'Read your Reflection Report' }).click({ timeout: 20_000 })
    await expect(page.getByRole('heading', { name: 'Reflection Report' })).toBeVisible()
    await expect(page.getByText(/Phoenixes: \+\d+ house points/)).toBeVisible()
    await expect(page.getByLabel(/^Grade /)).toBeVisible()

    // Play again keeps your house
    await page.getByRole('button', { name: 'Play again' }).click()
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('escape-the-school:save:v1') ?? '{}').house)).toBe('phoenixes')
  })
}

test('Play again after a judge-mode game stays in judge mode', async ({ page }) => {
  await seedSave(page, { cleared: [...ALL] })
  await page.evaluate(() => {
    const key = 'escape-the-school:save:v1'
    const save = JSON.parse(localStorage.getItem(key)!)
    localStorage.setItem(key, JSON.stringify({ ...save, judge: true, stats: { ...save.stats, finishedAt: Date.now() } }))
  })
  await page.reload()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByText(/\(Judge mode\)/)).toBeVisible()
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(page.getByText('Judge mode', { exact: true })).toBeVisible()
})
