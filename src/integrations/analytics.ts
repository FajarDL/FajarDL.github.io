import { z } from 'astro/zod'
import type { PublicVisits } from '../contracts'

const day = 86_400_000
const wib = 7 * 3_600_000
const tag = z.string().regex(/^[a-f0-9]{32}$/i)
export const analyticsHost = 'fajardl.github.io'

export function visitsWindow(at: Date) {
  const end = Math.floor((at.getTime() + wib) / day) * day - wib
  return {
    periodStart: new Date(end - 7 * day).toISOString(),
    periodEndExclusive: new Date(end).toISOString(),
  }
}

export function publicBeacon(env: NodeJS.ProcessEnv) {
  const result = tag.safeParse(env.CF_BEACON_TOKEN)
  return env.PORTFOLIO_SYNC === '1' && result.success ? result.data : undefined
}

// A missing bucket is unknown. Only an explicit zero denotes no visits.
const response = z.object({
  errors: z.array(z.unknown()).max(0).nullish(),
  data: z.object({
    viewer: z.object({
      accounts: z.tuple([
        z.object({
          daily: z.tuple([
            z.object({ sum: z.object({ visits: z.int().nonnegative() }) }),
          ]),
        }),
      ]),
    }),
  }),
})

export async function publicVisits(
  request: typeof fetch,
  env: NodeJS.ProcessEnv,
  now = new Date(),
): Promise<PublicVisits | undefined> {
  if (!publicBeacon(env) || env.CF_VISITS_VERIFIED !== '1') return
  const period = visitsWindow(now)
  try {
    const account = tag.parse(env.CF_ACCOUNT_ID)
    const site = tag.parse(env.CF_SITE_TAG)
    const token = z.string().trim().min(1).parse(env.CF_ANALYTICS_TOKEN)
    const start = Date.parse(period.periodStart)
    const firstDay = z.iso.date().parse(env.CF_FIRST_FULL_DAY_WIB)
    if (Date.parse(firstDay + 'T00:00:00+07:00') > start) return

    let visits = 0
    const signal = AbortSignal.timeout(30_000)
    // One full WIB day per query. Only validated tags and generated timestamps
    // enter the query. Never forward an upstream error body to the build log.
    for (let i = 0; i < 7; i++) {
      const from = new Date(start + i * day).toISOString().slice(0, 19) + 'Z'
      const until =
        new Date(start + (i + 1) * day).toISOString().slice(0, 19) + 'Z'
      const query = `query Visits {
        viewer {
          accounts(filter: {accountTag: "${account}"}) {
            daily: rumPageloadEventsAdaptiveGroups(limit: 1, filter: {
              siteTag: "${site}", requestHost: "${analyticsHost}",
              datetime_geq: "${from}", datetime_lt: "${until}"
            }) { sum { visits } }
          }
        }
      }`
      const res = await request(
        'https://api.cloudflare.com/client/v4/graphql',
        {
          method: 'POST',
          signal,
          redirect: 'error',
          headers: {
            Authorization: 'Bearer ' + token,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query }),
        },
      )
      if (!res.ok) throw Error()
      const { data } = response.parse(await res.json())
      visits += data.viewer.accounts[0].daily[0].sum.visits
      if (!Number.isSafeInteger(visits)) throw Error()
    }
    return { visits, ...period, updatedAt: now.toISOString(), estimated: true }
  } catch {
    console.warn(
      'Agregat kunjungan tidak dapat diverifikasi. Penghitung disembunyikan.',
    )
    return
  }
}

export function dateWib(iso: string, time = false) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'medium',
    ...(time ? { timeStyle: 'short' } : {}),
  }).format(new Date(iso))
}
