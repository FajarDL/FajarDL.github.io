import { expect, it, vi } from 'vitest'
import {
  publicBeacon,
  publicVisits,
  visitsWindow,
} from '../../src/integrations/analytics'
import { jsonLd } from '../../src/lib/seo'

const env = {
  PORTFOLIO_SYNC: '1',
  CF_BEACON_TOKEN: 'a'.repeat(32),
  CF_ACCOUNT_ID: 'b'.repeat(32),
  CF_SITE_TAG: 'c'.repeat(32),
  CF_ANALYTICS_TOKEN: 'read-fixture',
  CF_VISITS_VERIFIED: '1',
  CF_FIRST_FULL_DAY_WIB: '2026-12-26',
}
const at = new Date('2027-01-01T17:00:00Z')
const sample = (visits: unknown) => ({
  data: {
    viewer: { accounts: [{ daily: [{ sum: { visits }, extra: 'private' }] }] },
  },
})

it('rolls seven complete WIB days across a year at exactly 17:00 UTC', () => {
  expect(visitsWindow(at)).toEqual({
    periodStart: '2026-12-25T17:00:00.000Z',
    periodEndExclusive: '2027-01-01T17:00:00.000Z',
  })
  expect(visitsWindow(new Date(+at - 1)).periodEndExclusive).toBe(
    '2026-12-31T17:00:00.000Z',
  )
})
it('does not count previews, unverified metrics or incomplete history', async () => {
  const request = vi.fn<typeof fetch>()
  expect(publicBeacon({ ...env, PORTFOLIO_SYNC: '0' })).toBeUndefined()
  expect(publicBeacon(env)).toBe(env.CF_BEACON_TOKEN)
  for (const patch of [
    { PORTFOLIO_SYNC: '0' },
    { CF_VISITS_VERIFIED: '0' },
    { CF_FIRST_FULL_DAY_WIB: '2026-12-27' },
    { CF_BEACON_TOKEN: 'bad' },
  ]) {
    expect(
      await publicVisits(request, { ...env, ...patch }, at),
    ).toBeUndefined()
  }
  expect(request).not.toHaveBeenCalled()
})
it('requests seven adjacent site-specific buckets and only exposes the total', async () => {
  const queries: string[] = []
  const result = await publicVisits(
    async (_, init) => {
      queries.push(JSON.parse(String(init?.body)).query)
      return Response.json(sample(queries.length - 1))
    },
    env,
    at,
  )
  expect(queries).toHaveLength(7)
  for (const [i, query] of queries.entries()) {
    const iso = (n: number) =>
      new Date(+at - (7 - n) * 86400000).toISOString().replace('.000', '')
    expect(query).toContain('datetime_geq: "' + iso(i) + '"')
    expect(query).toContain('datetime_lt: "' + iso(i + 1) + '"')
    expect(query).toContain('requestHost: "fajardl.github.io"')
    expect(query).toContain('siteTag: "' + env.CF_SITE_TAG + '"')
    expect(query).toContain('sum { visits }')
  }
  expect(result).toEqual({
    visits: 21,
    ...visitsWindow(at),
    updatedAt: at.toISOString(),
    estimated: true,
  })
  expect(
    (await publicVisits(async () => Response.json(sample(0)), env, at))?.visits,
  ).toBe(0)
})
it('hides partial aggregates, schema errors and failed responses without logging payloads', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  try {
    for (const body of [
      sample(-1),
      sample(null),
      sample(1.5),
      sample('5'),
      { ...sample(6), errors: [{ message: 'private' }] },
      { data: { viewer: { accounts: [{ daily: [] }] } } },
      null,
    ]) {
      let n = 0
      const result = await publicVisits(
        async () =>
          ++n < 5
            ? Response.json(sample(1))
            : body
              ? Response.json(body)
              : new Response(null, { status: 403 }),
        env,
        at,
      )
      expect(result).toBeUndefined()
    }
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/private|read-fixture/)
  } finally {
    warn.mockRestore()
  }
})
it('keeps JSON-LD inside its own script tag', () => {
  const input = { name: '</script><p>example</p>' }
  expect(jsonLd(input)).not.toContain('<')
  expect(JSON.parse(jsonLd(input))).toEqual(input)
})
