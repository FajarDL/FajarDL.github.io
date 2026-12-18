import { expect, test, type Page } from '@playwright/test'
import { projects } from '../../src/data/projects'

const coreLabel = 'Aktifkan inti sistem'
const ready = (page: Page, name: string) =>
  page
    .locator('astro-island[component-export="' + name + '"]:not([ssr])')
    .waitFor({ state: 'attached' })

for (const [width, height] of [
  [360, 800],
  [768, 1024],
  [1280, 900],
  [1920, 1080],
]) {
  test(
    'Katalog dan detail mempertahankan pilihan pada ' + width,
    async ({ browser }) => {
      const page = await browser.newPage({
        viewport: { width, height },
        reducedMotion: 'reduce',
        hasTouch: width < 768,
      })
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      const fits = async () =>
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width)
      await page.goto('/')
      await ready(page, 'ProjectCatalog')
      await expect(
        page.getByRole('link', { name: /Baca studi kasus/ }),
      ).toBeInViewport({ ratio: 1 })
      await fits()
      const list = page.locator('#katalog-proyek')
      const search = list.getByRole('searchbox')
      const filter = (name: string) =>
        list.getByRole('button', { name, exact: true })
      await filter('AI').click()
      await filter('Laravel').click()
      await search.fill('ToKeN')
      await expect(list.locator('h3 a')).toHaveCount(1)
      const project = list.getByRole('link', { name: 'TimAI API', exact: true })
      await expect(page).toHaveURL(/kategori=AI&teknologi=Laravel/)
      expect(page.url().toLowerCase()).not.toContain('token')
      await filter('Hapus filter').press('Tab')
      await expect(project).toBeFocused()
      expect(
        await project.evaluate((el) => getComputedStyle(el).outlineStyle),
      ).not.toBe('none')
      await project.press('Enter')
      await expect(page).toHaveURL(/\/projects\/timai-api\/$/)
      expect((await page.reload())?.status()).toBe(200)
      await fits()
      await page.getByRole('link', { name: /Kembali ke katalog/ }).click()
      await expect(project).toBeFocused()
      await expect(project).toBeInViewport()
      await expect(search).toHaveValue('ToKeN')
      for (const label of ['AI', 'Laravel'])
        await expect(filter(label)).toHaveAttribute('aria-pressed', 'true')
      expect(page.url().toLowerCase()).not.toContain('token')
      await search.fill('tidak-ada-judul-ini')
      await expect(list.locator('h3 a')).toHaveCount(0)
      await filter('Hapus filter').click()
      await expect(list.locator('h3 a')).toHaveCount(projects.length)
      await expect(search).toHaveValue('')
      await fits()
      expect(errors).toEqual([])
      await page.close()
    },
  )
}

test('Kualitas tersimpan pada refresh dan preferensi sistem diutamakan', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const modules: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('/three.module.')) modules.push(r.url())
  })
  await page.goto('/')
  const core = page.getByRole('button', { name: coreLabel })
  await core.scrollIntoViewIfNeeded()
  await ready(page, 'HybridCore')
  await ready(page, 'GraphicsControl')
  for (const name of ['Tinggi', 'Sedang', 'Otomatis', 'Rendah']) {
    const button = page.getByRole('button', { name, exact: true })
    await button.click()
    await page.reload()
    await core.scrollIntoViewIfNeeded()
    await ready(page, 'HybridCore')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(core).toContainText('Minim gerak aktif')
    await expect(core.locator('svg')).toBeVisible()
    await expect(core.locator('canvas')).toHaveCount(0)
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(core).not.toContainText('Minim gerak aktif')
  await expect(core).toContainText('Rendah')
  expect(modules).toEqual([])
  expect(errors).toEqual([])
})

test('Tanpa WebGL, ketukan, terminal dan tautan tetap berfungsi', async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 360, height: 800 },
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = new Proxy(original, {
      apply(target, canvas, args) {
        return String(args[0]).includes('webgl')
          ? null
          : Reflect.apply(target, canvas, args)
      },
    })
  })
  await page.goto('/')
  const core = page.getByRole('button', { name: coreLabel })
  await core.scrollIntoViewIfNeeded()
  await expect(core).toContainText('WebGL tidak tersedia')
  await core.tap()
  await expect(core).toContainText('Inti diaktifkan')
  const search = page.getByRole('searchbox')
  await search.focus()
  await page.keyboard.press('Alt+Shift+t')
  const trigger = page.getByRole('button', { name: 'Buka terminal' })
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await trigger.tap()
  const input = page.getByRole('textbox', { name: 'Terminal', exact: true })
  const send = async (text: string) => {
    await input.fill(text)
    await input.press('Enter')
  }
  await send('uji-tidak-dikenal')
  await expect(page.locator('output')).toContainText('Perintah tidak dikenal')
  await send('open tidak-ada')
  await expect(page.locator('output')).toContainText('Gunakan open')
  await send('clear')
  await expect(page.locator('output')).toBeEmpty()
  for (const label of ['GitHub', 'LinkedIn']) {
    await send(label)
    const link = page.locator('footer').getByRole('link', { name: label })
    const href = await link.getAttribute('href')
    expect(href).toMatch(/^https:\/\//)
    await expect(page.locator('output a')).toHaveAttribute('href', href!)
  }
  await send('exit')
  await expect(trigger).toBeFocused()
  await page.getByRole('link', { name: /Baca studi kasus/ }).tap()
  await expect(page).toHaveURL(/\/projects\/timai-api\/$/)
  await page.close()
})
