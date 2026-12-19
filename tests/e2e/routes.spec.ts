import { test, expect } from '@playwright/test'
import { projects, projectPath } from '../../src/data/projects'

for (const width of [320, 360, 390, 768, 1440]) {
  test('Studi kasus statis pada ' + width, async ({ browser }) => {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width, height: 844 },
    })
    await page.goto('/')
    const nav = page.locator('#katalog-proyek')
    await expect(nav.locator('h3 a')).toHaveCount(4)
    for (const project of projects) {
      const path = projectPath(project)
      await nav.getByRole('link', { name: project.title, exact: true }).click()
      await expect(page).toHaveURL('http://127.0.0.1:4321' + path)
      expect((await page.reload())?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveText(project.title)
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
        'href',
        'https://fajardl.github.io' + path,
      )
      await expect(page.locator('meta[name=description]')).toHaveAttribute(
        'content',
        project.summary,
      )
      await expect(
        page.getByRole('link', { name: /Kode sumber/ }),
      ).toHaveAttribute('href', project.repoUrl)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width)
      await page.getByRole('link', { name: /Kembali ke katalog/ }).click()
      await expect(page.locator('#katalog-proyek')).toBeInViewport()
    }
    await page.close()
  })
}

test('TimAI melalui keyboard di ponsel', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  await expect(page.locator('nav#studi-kasus')).toHaveCount(0)
  const featured = page.getByRole('link', { name: /Baca studi kasus/ })
  for (let i = 0; i < 2; i++) await page.keyboard.press('Tab')
  await expect(featured).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects\/timai-api\/$/)
  await page.reload()
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: /Kembali ke katalog/ }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#katalog-proyek')).toBeInViewport()
  const search = page.getByRole('searchbox')
  const timai = page.getByRole('link', { name: 'TimAI API', exact: true })
  await expect(
    page.locator('astro-island[component-export="ProjectCatalog"]:not([ssr])'),
  ).toBeAttached()
  const filters = page.locator('#katalog-proyek button[aria-pressed]')
  const filterCount = await filters.count()
  if (
    (await page.evaluate(
      () => sessionStorage.getItem('fajardl.catalog.v1') !== null,
    )) ||
    (await timai.evaluate((el) => el === document.activeElement))
  ) {
    await expect(timai).toBeFocused()
    for (let i = 0; i <= filterCount; i++)
      await page.keyboard.press('Shift+Tab')
  } else {
    await page.keyboard.press('Tab')
  }
  await expect(search).toBeFocused()
  for (let i = 0; i < filterCount; i++) {
    await page.keyboard.press('Tab')
    await expect(filters.nth(i)).toBeFocused()
  }
  await page.keyboard.press('Tab')
  await expect(timai).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects\/timai-api\/$/)
})
