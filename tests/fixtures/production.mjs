// Preload only in an isolated rehearsal. Refuse any attempt to use real credentials.
import assert from 'node:assert/strict'
if (
  process.env.GITHUB_ACTIONS === 'true' &&
  process.env.GITHUB_REF === 'refs/heads/main'
) {
  throw Error('Rehearsal is not permitted on main in Actions')
}
for (const key of [
  'CF_ANALYTICS_TOKEN',
  'CF_ACCOUNT_ID',
  'CF_BEACON_TOKEN',
  'CF_SITE_TAG',
  'GITHUB_TOKEN',
]) {
  if (process.env[key]) throw Error('Run in a sandbox without credentials')
}
Object.assign(process.env, {
  PORTFOLIO_SYNC: '1',
  GITHUB_TOKEN: 'fixture-github-only',
  CF_ANALYTICS_TOKEN: 'fixture-cloudflare-only',
  CF_BEACON_TOKEN: 'a'.repeat(32),
  CF_ACCOUNT_ID: 'b'.repeat(32),
  CF_SITE_TAG: 'c'.repeat(32),
  CF_FIRST_FULL_DAY_WIB: '2025-01-01',
  CF_VISITS_VERIFIED: '1',
  GITHUB_SHA: 'd'.repeat(40),
})
const repo = {
  id: 1488548715,
  name: 'TimAI-API',
  owner: { id: 64673909, login: 'FajarDL' },
  private: false,
  archived: false,
  fork: false,
  stargazers_count: 3,
  topics: [],
  language: 'PHP',
  pushed_at: null,
}
const catalog =
  process.env.SCENARIO === 'empty'
    ? []
    : [
        repo,
        {
          ...repo,
          id: 999,
          name: 'DataMiningAssociationRuleRecommendationEngineService',
          topics: ['portfolio'],
        },
      ]
globalThis.fetch = async (input, init) => {
  const url = new URL(input)
  if (url.hostname === 'api.cloudflare.com') {
    assert.equal(init.headers.Authorization, 'Bearer fixture-cloudflare-only')
    if (process.env.SCENARIO === 'unavailable')
      return new Response(null, { status: 403 })
    return Response.json({
      data: { viewer: { accounts: [{ daily: [{ sum: { visits: 3 } }] }] } },
    })
  }
  assert.equal(url.hostname, 'api.github.com')
  assert.equal(init.headers.Authorization, 'Bearer fixture-github-only')
  if (url.pathname.endsWith('/languages')) return Response.json({ PHP: 400 })
  if (url.pathname.endsWith('/repos'))
    return Response.json(process.env.SCENARIO === 'partial' ? [] : catalog)
  if (url.pathname === '/users/FajarDL')
    return Response.json({ public_repos: catalog.length })
  if (url.pathname === '/graphql') return new Response(null, { status: 502 })
  throw Error('Unexpected request')
}
