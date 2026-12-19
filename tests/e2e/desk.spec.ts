import { test, expect } from '@playwright/test'

test('pilihan meja tetap terlihat setelah ponsel diputar', async ({ page }) => {
  const landscape = { width: 844, height: 390 }
  await page.setViewportSize(landscape)
  await page.goto('/')
  const desk = page.locator(
    'astro-island[component-export="MejaFajar"]:not([ssr])',
  )
  const active = desk.locator('button[aria-pressed=true]')
  for (const label of ['Headphone', 'Buku', 'Monitor', 'Kalender']) {
    await desk.getByRole('button', { name: new RegExp(label) }).click()
    for (const viewport of [{ width: 390, height: 844 }, landscape]) {
      await page.setViewportSize(viewport)
      await expect(active).toHaveAccessibleName(new RegExp(label))
      await expect
        .poll(() =>
          active.evaluate((el) => {
            const box = el.getBoundingClientRect()
            return (
              box.left >= 0 &&
              box.right <= innerWidth &&
              document.documentElement.scrollWidth === innerWidth
            )
          }),
        )
        .toBe(true)
    }
  }
})

const isDeskImage = (url: URL) =>
  /^\/visual\/meja-fajar[-.\w]*\.(?:png|webp|avif)$/i.test(url.pathname)

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  for (const failure of [false, true]) {
    const state = failure ? 'gagal' : 'tersedia'
    test(`Urutan dan fokus meja ${viewport.width}px saat ilustrasi ${state}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      const requests: string[] = []
      page.on('request', (request) => {
        if (
          request.resourceType() === 'image' &&
          isDeskImage(new URL(request.url()))
        )
          requests.push(request.url())
      })
      if (failure) {
        // Blokir juga kandidat responsif dan PNG cadangan jika dicoba ulang.
        await page.route(isDeskImage, (route) =>
          route.fulfill({ status: 404, body: '' }),
        )
      }
      await page.goto('/')
      const desk = page.locator(
        'astro-island[component-export="MejaFajar"]:not([ssr])',
      )
      const fallback = desk.getByText(/Ilustrasi meja tidak dapat/)
      if (failure) {
        await expect(fallback).toBeVisible()
        expect(requests.length).toBeGreaterThan(0)
      } else {
        const image = desk.locator('img')
        await expect(image).toBeVisible()
        await expect
          .poll(() =>
            image.evaluate((img: HTMLImageElement) => img.naturalWidth),
          )
          .toBeGreaterThan(0)
        await expect(fallback).toBeHidden()
        expect(requests).toEqual([
          await image.evaluate((img: HTMLImageElement) => img.currentSrc),
        ])
      }
      const active = desk.locator('button[aria-pressed=true]')
      await active.focus()
      for (const [key, slug] of [
        ['ArrowRight', 'si-rotasi'],
        ['ArrowRight', 'discord-bot'],
        ['ArrowDown', 'bacabaca'],
        ['ArrowLeft', 'discord-bot'],
        ['ArrowUp', 'si-rotasi'],
        ['ArrowLeft', 'timai-api'],
      ]) {
        await page.keyboard.press(key)
        await expect(
          desk.getByRole('link', { name: 'Baca studi kasus' }),
        ).toHaveAttribute('href', '/projects/' + slug + '/')
        await expect(active).toBeFocused()
      }
    })
  }
}

test('tiga teknologi berbeda membuka satu lencana', async ({ page }) => {
  await page.goto('/')
  const skills = page.locator('[data-module-id="sys-02"]')
  await skills.scrollIntoViewIfNeeded()
  await skills.locator('astro-island:not([ssr])').waitFor({ state: 'attached' })
  const progress = () =>
    page.evaluate(
      () =>
        JSON.parse(
          localStorage.getItem('fajardl.progress.v1') ?? '{}',
        ).earned.filter((id: string) => id === 'curiosity').length,
    )
  for (const name of ['PHP', 'PHP', 'PHP', 'React'])
    await skills.getByRole('button', { name, exact: true }).click()
  expect(await progress()).toBe(0)
  for (const name of ['Laravel', 'PHP'])
    await skills.getByRole('button', { name, exact: true }).click()
  expect(await progress()).toBe(1)
})
