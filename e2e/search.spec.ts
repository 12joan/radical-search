import { test, expect } from '@playwright/test'

test('search for kanji', async ({ page }) => {
  await page.goto('/radical-search/')
  await page.getByRole('searchbox').fill('lack heart')
  const firstResult = page.getByRole('article').first()
  await expect(firstResult).toContainText('恣')
  await expect(firstResult).toContainText('Lack')
  await expect(firstResult).toContainText('Heart')
})

test('prefers simple kanji', async ({ page }) => {
  await page.goto('/radical-search/')
  await page.getByRole('searchbox').fill('horse')
  const firstResult = page.getByRole('article').first()
  await expect(firstResult).toContainText('馬')
})
