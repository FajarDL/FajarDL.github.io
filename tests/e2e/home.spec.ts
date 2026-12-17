import { test, expect } from '@playwright/test'
test('static project remains available without scripts', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Kode sumber' })).toHaveAttribute(
    'href',
    'https://github.com/FajarDL/TimAI-API',
  )
  await page.close()
})
test('search and local command on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.locator('astro-island[ssr]').first().waitFor({ state: 'detached' })
  const input = page.getByRole('searchbox')
  await input.fill('xyz')
  await expect(page.getByText('Tidak ada proyek yang cocok.')).toBeVisible()
  await input.fill('timai')
  await expect(page.getByRole('heading', { name: 'TimAI API' })).toBeVisible()
  await page.getByLabel('Terminal').fill('projects')
  await page.getByRole('button', { name: 'Jalankan' }).click()
  await expect(page.locator('output')).toHaveText('TimAI API')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390)
})
