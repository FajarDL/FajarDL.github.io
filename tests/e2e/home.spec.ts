import { test, expect } from '@playwright/test'
import { projects } from '../../src/data/projects'
test('static project remains available without scripts', async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/')
  await expect(
    page
      .locator('article#timai-api')
      .getByRole('link', { name: 'Kode sumber' }),
  ).toHaveAttribute('href', 'https://github.com/FajarDL/TimAI-API')
  await page.close()
})
test('search and local command on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(
    page.locator('astro-island[component-export="ProjectCatalog"]:not([ssr])'),
  ).toBeAttached()
  const input = page.getByRole('searchbox')
  const timai = page
    .locator('article#timai-api')
    .getByRole('heading', { name: 'TimAI API', exact: true })
  await expect(timai).toBeVisible()
  await input.fill('xyz')
  await expect(timai).toHaveCount(0)
  await expect(page.getByText('Tidak ada proyek yang cocok.')).toBeVisible()
  await input.fill('timai')
  await expect(timai).toBeVisible()
  await expect(
    page.locator('astro-island[component-export="Terminal"]:not([ssr])'),
  ).toBeAttached()
  const opener = page.getByRole('button', {
    name: 'Buka terminal',
    exact: true,
  })
  if (await opener.isVisible()) await opener.click()
  await page
    .getByRole('textbox', { name: 'Terminal', exact: true })
    .fill('projects')
  await page.getByRole('button', { name: 'Jalankan' }).click()
  await expect(page.locator('output')).toHaveText(
    projects.map((p) => p.title).join(', '),
  )
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390)
})
