import { test, expect } from '@playwright/test'

test('search for kanji', async ({ page }) => {
  await page.goto('/radical-search/')
  await page.getByRole('searchbox').fill('lack heart')
  const firstResult = page.getByRole('article').first()
  await expect(firstResult).toContainText('恣')
  await expect(firstResult).toContainText('Lack')
  await expect(firstResult).toContainText('Heart')
})

test('keyboard navigation', async ({ page }) => {
  await page.goto('/radical-search/')

  const input = page.getByRole('searchbox')
  await input.fill('warrio')

  const results = page.getByRole('article')
  await expect(results).toHaveCount(3)
  await expect(input).toBeFocused()

  const [firstResult, secondResult, thirdResult] = await results.all()

  await test.step('ArrowDown', async () => {
    await page.keyboard.press('ArrowDown')
    await expect(firstResult.getByRole('link')).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect(secondResult.getByRole('link')).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect(thirdResult.getByRole('link')).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect(thirdResult.getByRole('link')).toBeFocused()
  })

  await test.step('ArrowUp', async () => {
    await page.keyboard.press('ArrowUp')
    await expect(secondResult.getByRole('link')).toBeFocused()

    await page.keyboard.press('ArrowUp')
    await expect(firstResult.getByRole('link')).toBeFocused()

    await page.keyboard.press('ArrowUp')
    await expect(input).toBeFocused()

    await page.keyboard.press('ArrowUp')
    await expect(input).toBeFocused()
  })

  await test.step('focus input when the user types', async () => {
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(secondResult.getByRole('link')).toBeFocused()

    await page.keyboard.type('r')
    await expect(input).toBeFocused()
    await expect(input).toHaveValue('warrior')
  })

  await test.step('activate first result on enter', async () => {
    const firstResultHref = await firstResult
      .getByRole('link')
      .getAttribute('href')
    if (!firstResultHref) throw new Error('Missing href')

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(firstResultHref)
  })
})
