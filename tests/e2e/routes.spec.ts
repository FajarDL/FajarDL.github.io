import { test, expect } from '@playwright/test'
import { projects, projectPath } from '../../src/data/projects'

for (const width of [390, 1440]) {
  test('Studi kasus statis pada ' + width, async ({ browser }) => {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width, height: 844 },
    })
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Studi kasus' })
    await expect(nav.getByRole('link')).toHaveCount(4)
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
      await page
        .getByRole('link', { name: /Kembali ke daftar studi kasus/ })
        .click()
      await expect(page.locator('#studi-kasus')).toBeInViewport()
    }
    await page.close()
  })
}
