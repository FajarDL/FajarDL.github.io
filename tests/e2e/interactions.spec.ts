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

test('delapan lencana melalui UI, kualitas dan sesi berikutnya', async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const hydrated = async (name: string) =>
    page
      .locator('astro-island[component-export="' + name + '"]:not([ssr])')
      .waitFor({ state: 'attached' })
  const action = { name: /^Aktifkan inti sistem( statis)?$/ }
  await page.getByRole('button', action).scrollIntoViewIfNeeded()
  await page
    .locator('astro-island:not([ssr])')
    .getByRole('button', action)
    .click()
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('fajardl.progress.v1') ?? '{}')
            .earned,
      ),
    )
    .toContain('core')
  await hydrated('GraphicsControl')
  await page.getByRole('button', { name: 'Sedang', exact: true }).click()
  const skills = page.locator('[data-module-id="sys-02"]')
  await skills.scrollIntoViewIfNeeded()
  await hydrated('SkillsPanel')
  for (const name of ['PHP', 'Laravel', 'React'])
    await skills.getByRole('button', { name, exact: true }).click()
  for (const section of await page.locator('[data-module-id]').all()) {
    await section.scrollIntoViewIfNeeded()
    await expect(section).toBeInViewport()
  }
  await hydrated('Terminal')
  await page.keyboard.press('Alt+Shift+t')
  const terminal = page.getByRole('textbox', { name: 'Terminal', exact: true })
  for (const command of ['help', 'whoami', 'projects', 'skills', 'about']) {
    await terminal.fill(command)
    await terminal.press('Enter')
  }
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Buka terminal' }),
  ).toBeFocused()
  await expect(page.getByText('5 / 8 terbuka', { exact: true })).toBeVisible()
  for (const p of projects) await page.goto(projectPath(p))
  await page.goto('/')
  await page.reload()
  await expect(page.getByText('7 / 8 terbuka', { exact: true })).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Sedang', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  const next = await context.newPage()
  await next.goto('/')
  await expect(next.getByText('8 / 8 terbuka', { exact: true })).toBeVisible()
  await next.close()
})
