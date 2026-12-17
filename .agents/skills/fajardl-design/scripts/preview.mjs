// Capture static Astro output only. No live server or external requests.
import { chromium } from '@playwright/test'
import { mkdtemp, realpath, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'

const dist = await realpath('dist')
const folder = await mkdtemp(join(tmpdir(), 'fajardl-design-'))
const origin = 'http://localhost'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
const report = []
console.log(folder)
try {
  for (const [width, height] of [
    [320, 800],
    [360, 800],
    [390, 844],
    [768, 1024],
    [1440, 900],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width < 768,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    })
    const errors = []
    const blocked = new Set()
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      if (url.origin !== origin) {
        blocked.add(url.origin)
        return route.abort()
      }
      try {
        const path = resolve(dist, '.' + decodeURIComponent(url.pathname))
        if (path !== dist && !path.startsWith(dist + sep)) return route.abort()
        const file = await realpath(
          (await stat(path)).isDirectory() ? join(path, 'index.html') : path,
        )
        if (!file.startsWith(dist + sep)) return route.abort()
        await route.fulfill({ path: file })
      } catch {
        errors.push(url.pathname)
        await route.fulfill({ status: 404, body: 'Not found' })
      }
    })
    const page = await context.newPage()
    page.on('pageerror', (error) => errors.push(error.message))
    async function capture(slug, path) {
      const response = await page.goto(new URL(path, origin).href)
      if (!response?.ok()) throw Error('Halaman tidak ditemukan ' + path)
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        )
      })
      const evidence = await page.evaluate(() => {
        const h1 = document.querySelector('h1')
        const title = h1?.getBoundingClientRect()
        const visible = (el) => {
          const r = el.getBoundingClientRect()
          return (
            r.width &&
            r.height &&
            r.top >= 0 &&
            r.bottom <= innerHeight &&
            r.left >= 0 &&
            r.right <= innerWidth
          )
        }
        const firstProject = Array.from(
          document.querySelectorAll('a[href^="/projects/"]'),
        ).find(visible)
        const panels = Array.from(
          document.querySelectorAll('main :is(article,section,div,aside)'),
        ).filter((el) => {
          const css = getComputedStyle(el)
          const r = el.getBoundingClientRect()
          return (
            r.width >= 180 &&
            r.height >= 80 &&
            parseFloat(css.borderTopWidth) > 0 &&
            parseFloat(css.borderTopLeftRadius) > 0
          )
        })
        return {
          heading: h1?.innerText,
          headingBottom: title && Math.round(title.bottom),
          firstProject: firstProject?.getAttribute('href') ?? null,
          headingFont: h1 && getComputedStyle(h1).fontFamily,
          fontsLoaded: Array.from(document.fonts)
            .filter((f) => f.status === 'loaded')
            .map((f) => f.family),
          roundedPanels: panels.length,
          nestedPanels: panels.filter((p) =>
            panels.some((parent) => parent !== p && parent.contains(p)),
          ).length,
          overflow: Math.max(
            0,
            document.documentElement.scrollWidth - innerWidth,
          ),
          outside: Array.from(
            document.querySelectorAll('main :is(a,button,h1,h2,h3,p,input)'),
          )
            .filter((el) => {
              const r = el.getBoundingClientRect()
              return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1)
            })
            .map((el) => el.tagName + ' ' + el.textContent.trim().slice(0, 40))
            .slice(0, 12),
        }
      })
      const file = join(folder, slug + '-' + width)
      await page.screenshot({
        path: file + '-awal.png',
        animations: 'disabled',
      })
      await page.screenshot({
        path: file + '-penuh.png',
        fullPage: true,
        animations: 'disabled',
      })
      report.push({
        path,
        width,
        height,
        ...evidence,
        errors: errors.splice(0),
        externalOriginsBlocked: [...blocked],
      })
      blocked.clear()
    }
    await capture('beranda', '/')
    if (width === 390 || width === 1440) {
      const detail = await page
        .locator('a[href^="/projects/"]')
        .first()
        .getAttribute('href', { timeout: 2000 })
        .catch(() => null)
      if (detail) await capture('detail', detail)
      else console.warn('Tidak ada tautan studi kasus pada lebar ' + width)
    }
    await context.close()
  }
  await writeFile(
    join(folder, 'review.json'),
    JSON.stringify(report, null, 2) + '\n',
  )
  console.table(
    report.map(
      ({
        width,
        path,
        firstProject,
        roundedPanels,
        nestedPanels,
        overflow,
        errors,
      }) => ({
        width,
        path,
        firstProject,
        roundedPanels,
        nestedPanels,
        overflow,
        errors: errors.length,
      }),
    ),
  )
  if (report.some((r) => r.errors.length || r.overflow)) process.exitCode = 1
} finally {
  await browser.close()
}
