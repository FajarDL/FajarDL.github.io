import { test, expect } from '@playwright/test'
import { readdir } from 'node:fs/promises'
import { projects, projectPath } from '../../src/data/projects'

const origin = 'https://fajardl.github.io'
const release = process.env.CHECK_RELEASE === '1'
test('metadata, katalog, sitemap dan 404 tanpa JavaScript', async ({
  browser,
  request,
}) => {
  test.setTimeout(120000)
  const page = await browser.newPage({ javaScriptEnabled: false })
  const home = await page.goto('/')
  expect(home?.status()).toBe(200)
  const routes = await page
    .locator('#katalog-proyek h3 a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')!))
  if (!release) expect(routes.sort()).toEqual(projects.map(projectPath).sort())
  const files = await readdir('dist/projects').catch((err) => {
    if (err.code === 'ENOENT') return []
    throw err
  })
  expect(files.map((f) => '/projects/' + f + '/').sort()).toEqual(
    [...routes].sort(),
  )
  const xml = await (await request.get('/sitemap.xml')).text()
  const locations = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, 'application/xml')
    if (doc.querySelector('parsererror')) throw Error('XML tidak valid')
    return Array.from(doc.querySelectorAll('loc'), (el) => el.textContent)
  }, xml)
  expect(locations.sort()).toEqual(
    ['/', ...routes].map((path) => origin + path).sort(),
  )
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain(
    release ? 'Sitemap: ' + origin + '/sitemap.xml' : 'Disallow: /',
  )
  const titles = new Set<string>()
  for (const path of ['/', ...routes]) {
    expect((await page.goto(path))?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')
    await expect(page.locator('h1')).toHaveCount(1)
    const title = await page.title()
    expect(title).toBeTruthy()
    expect(titles.has(title)).toBeFalsy()
    titles.add(title)
    const description = await page
      .locator('meta[name=description]')
      .getAttribute('content')
    expect(description?.length).toBeGreaterThan(0)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      origin + path,
    )
    await expect(page.locator('meta[name=robots]')).toHaveAttribute(
      'content',
      release ? 'index,follow' : 'noindex,follow',
    )
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      origin + path,
    )
    for (const kind of ['property="og', 'name="twitter']) {
      await expect(page.locator('meta[' + kind + ':title"]')).toHaveAttribute(
        'content',
        title,
      )
      await expect(
        page.locator('meta[' + kind + ':description"]'),
      ).toHaveAttribute('content', description!)
      await expect(page.locator('meta[' + kind + ':image"]')).toHaveAttribute(
        'content',
        origin + '/visual/meja-fajar.png',
      )
    }
    const ld = JSON.parse(
      await page.locator('script[type="application/ld+json"]').innerText(),
    )
    expect(ld.url).toBe(origin + path)
    if (path === '/') {
      expect(ld['@type']).toBe('Person')
      expect(ld.sameAs).toContain('https://github.com/FajarDL')
      expect(ld.sameAs).toContain(
        'https://www.linkedin.com/in/fajar-daya-lutfiana-524550330/',
      )
    } else {
      expect(ld['@type']).toBe('SoftwareSourceCode')
      expect(ld.codeRepository).toBe(
        await page
          .getByRole('link', { name: /Kode sumber/ })
          .getAttribute('href'),
      )
    }
  }
  expect(
    (await (await request.get('/visual/meja-fajar.png')).body())
      .subarray(1, 4)
      .toString(),
  ).toBe('PNG')
  expect(
    (await (await request.get('/favicon.ico')).body()).readUInt16LE(2),
  ).toBe(1)
  expect((await page.goto('/rute-yang-tidak-ada/'))?.status()).toBe(404)
  await expect(page.locator('meta[name=robots]')).toHaveAttribute(
    'content',
    'noindex,follow',
  )
  await page.getByRole('link', { name: 'Kembali ke beranda' }).click()
  await expect(page.locator('#katalog-proyek')).toBeAttached()
  await page.close()
})

// Hanya simulasi 'changed' yang menyediakan kedua proyek ini secara berurutan.
if (release && process.env.SCENARIO === 'changed') {
  test('Nama repositori panjang tetap di dalam kolom studi kasus', async ({
    browser,
  }) => {
    const name = 'DataMiningAssociationRuleRecommendationEngineService'
    const page = await browser.newPage({ javaScriptEnabled: false })
    const checkWidths = async (selector: string) => {
      for (const width of [320, 360, 390, 768, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 844 })
        await page.evaluate(() => document.fonts.ready)
        const overflow = await page
          .locator(selector)
          .evaluateAll((elements) =>
            [document.documentElement, ...elements].map(
              (el) => el.scrollWidth - el.clientWidth,
            ),
          )
        expect
          .soft(Math.max(...overflow), selector + ' · ' + width + ' px')
          .toBe(0)
      }
    }

    await page.goto('/projects/timai-api/')
    const next = page.getByRole('link', { name: 'Proyek berikutnya · ' + name })
    await expect(next).toHaveAttribute('href', '/projects/repo-999/')
    await checkWidths('main footer')
    await next.click()
    await page.reload()
    await expect(page.locator('h1')).toHaveText(name)
    await expect(page.locator('header')).toContainText(
      'Repositori publik ' + name,
    )
    await checkWidths('h1, article header p')
    await page.getByRole('link', { name: /Kembali ke katalog/ }).click()
    await expect(page.locator('#katalog-proyek')).toBeInViewport()
    await page.close()
  })
}

test('hanya satu beacon di origin produksi, kegagalan pelacak tidak memblokir UI', async ({
  page,
  baseURL,
}) => {
  let hits = 0
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.origin === origin)
      return route.fulfill({
        response: await route.fetch({
          url: baseURL + url.pathname + url.search,
        }),
      })
    if (url.origin === baseURL) return route.continue()
    if (url.hostname === 'static.cloudflareinsights.com') hits++
    return route.abort()
  })
  await page.goto('/')
  await expect(page.getByRole('searchbox')).toBeVisible()
  await expect(page.locator('script[data-cf-beacon]')).toHaveCount(0)
  expect(hits).toBe(0)
  await page.goto(origin + '/')
  await page
    .locator('astro-island[component-export="ProjectCatalog"]:not([ssr])')
    .waitFor({ state: 'attached' })
  const enabled = release && process.env.CHECK_BEACON === '1'
  await expect(page.locator('script[data-cf-beacon]')).toHaveCount(
    enabled ? 1 : 0,
  )
  await page.getByRole('searchbox').fill('uji-pencarian-lokal')
  expect(page.url()).not.toContain('uji-pencarian-lokal')
  expect(hits).toBe(enabled ? 1 : 0)
  if (enabled) {
    const config = await page
      .locator('script[data-cf-beacon]')
      .getAttribute('data-cf-beacon')
    expect(JSON.parse(config!).spa).toBe(false)
  }
  await page.reload()
  await expect(page.getByRole('searchbox')).toBeVisible()
  expect(hits).toBe(enabled ? 2 : 0)

  // Hentikan permintaan baru dan tunggu aset yang masih diproses route.fetch
  // sebelum Playwright membuang respons saat menutup konteks.
  await page.goto('about:blank')
  await page.unrouteAll({ behavior: 'wait' })
})
