/* Judge mode: a short game with choices on the hardest questions. */
import { expect, test } from '@playwright/test'
import { isCorrect } from '../../src/game/answers'
import { answerAllQuestions, enterRoom, findDigit, freshStart, levels } from './helpers'

test('every judge-mode choice list has exactly one right answer', () => {
  for (const level of levels) {
    expect(level.judgePicks).toHaveLength(3)
    const hardest = level.questions[level.judgePicks[2]]
    const choices = hardest.wordBank ?? hardest.judgeChoices ?? []
    expect(choices, level.name).toHaveLength(4)
    expect(choices.filter((c) => isCorrect(c, hardest.answers)), level.name).toHaveLength(1)
  }
})

test('judge mode: the whole school, three questions a room', async ({ page }) => {
  test.setTimeout(180_000)
  await freshStart(page)
  await page.getByRole('button', { name: 'Play' }).click()
  await page.getByRole('radio', { name: /Judge mode/ }).check()
  await page.screenshot({ path: test.info().outputPath('picker.png') })
  await page.getByRole('button', { name: 'Phoenixes' }).click()
  await expect(page.getByText('Judge mode', { exact: true })).toBeVisible()

  for (const level of levels) {
    await enterRoom(page, level.name)
    await expect(page.getByText('Question 1 of 3', { exact: true })).toBeVisible()
    await answerAllQuestions(page, async (n) => {
      if (n === 3) {
        await expect(page.getByRole('group', { name: 'Word bank: choose one' }).getByRole('button')).toHaveCount(4)
        await page.waitForTimeout(500)
        await page.screenshot({ path: test.info().outputPath(`${level.id}.png`) })
      }
    })
    if (level.id === 'cafeteria') break
    await findDigit(page, level.id)
    await page.getByRole('button', { name: 'Back to the hallway' }).click()
  }
  await expect(page.getByText('All answered!')).toBeVisible()
})

test('the full game still asks five questions', async ({ page }) => {
  await freshStart(page)
  await page.getByRole('button', { name: 'Play' }).click()
  await page.getByRole('button', { name: 'Phoenixes' }).click()
  await enterRoom(page, 'Classroom')
  await expect(page.getByText('Question 1 of 5', { exact: true })).toBeVisible()
  await expect(page.getByText('Judge mode', { exact: true })).toHaveCount(0)
})
