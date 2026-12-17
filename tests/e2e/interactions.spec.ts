import { test, expect } from '@playwright/test'
import { projects, projectPath } from '../../src/data/projects'
test('Lencana proyek bertahan tanpa menganggap refresh sebagai kunjungan baru', async ({
  page,
}) => {
  for (const p of projects) await page.goto(projectPath(p))
  await page.reload()
  const progress = () =>
    page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('fajardl.progress.v1') ?? '{}').earned,
    )
  await expect.poll(progress).toContain('collector')
  expect(await progress()).toContain('hunter')
  expect(await progress()).not.toContain('returning')
})
test('Terminal dan detail tetap tersedia tanpa penyimpanan', async ({
  page,
}) => {
  await page.addInitScript(() => {
    for (const key of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, key, {
        get() {
          throw new Error('blocked')
        },
      })
  })
  await page.goto('/')
  await expect(
    page.locator('astro-island[component-export="Terminal"]:not([ssr])'),
  ).toBeAttached()
  const opener = page.getByRole('button', {
    name: 'Buka terminal',
    exact: true,
  })
  if (await opener.isVisible()) await opener.click()
  const line = page.getByRole('textbox', { name: 'Terminal', exact: true })
  await line.fill('open timai-api')
  await line.press('Enter')
  await expect(page).toHaveURL(/\/projects\/timai-api\/$/)
  await expect(page.locator('h1')).toHaveText('TimAI API')
})
