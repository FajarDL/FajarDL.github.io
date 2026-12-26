import { expect, it } from 'vitest'
import {
  sync,
  calendar,
  validate,
  selectProjects,
} from '../../src/integrations/github'
import { repository as repo, calendarResponse } from '../fixtures/github'
import { projects } from '../../src/data/projects'
import { filterUrl, restore } from '../../src/lib/catalog'
import { results } from '../../src/lib/adapters'
const other = { ...repo, id: 42, name: 'other', topics: ['portfolio'] }
it('keeps routes on rename and respects exclusions before featured', () => {
  expect(selectProjects([{ ...repo, name: 'new-name' }])[0]).toMatchObject({
    slug: 'timai-api',
    repoUrl: 'https://github.com/FajarDL/new-name',
  })
  expect(selectProjects([repo, other], [repo.id, 42])).toEqual([])
  for (const patch of [
    { fork: true },
    { archived: true },
    { name: 'FajarDL.github.io' },
    { topics: ['featured'] },
  ]) {
    expect(selectProjects([{ ...other, ...patch }])).toEqual([])
  }
  expect(selectProjects([{ ...other, name: 'changed' }])[0].slug).toBe(
    'repo-42',
  )
  expect(selectProjects([])).toEqual([])
})
it('rejects invalid URLs and duplicate slugs', () => {
  expect(() =>
    validate([{ ...projects[0], demoUrl: 'javascript:void(0)' }]),
  ).toThrow()
  expect(() =>
    validate([projects[0], { ...projects[1], slug: projects[0].slug }]),
  ).toThrow()
})
function api(batch: unknown[], total = batch.length): typeof fetch {
  return async (input) => {
    const url = String(input)
    if (url.endsWith('graphql')) return new Response(null, { status: 502 })
    if (url.endsWith('languages')) return Response.json({ PHP: 400 })
    if (url.includes('/repos?')) return Response.json(batch)
    return Response.json({ public_repos: total })
  }
}
it('aborts incomplete, invalid and failed inventories', async () => {
  for (const fetcher of [
    api([repo], 2),
    api([repo, repo]),
    api([{ ...repo, private: true }]),
    async () => new Response(null, { status: 503 }),
  ]) {
    await expect(sync(fetcher)).rejects.toThrow()
  }
  expect((await sync(api([]))).activity.status).toBe('empty')
})
it('separates account totals from curated projects and hides failed calendar', async () => {
  const snapshot = await sync(api([repo, { ...other, fork: true }]), 'fixture')
  expect(snapshot.activity).toMatchObject({
    status: 'ready',
    publicRepos: 2,
    stars: 3,
    languages: [{ name: 'PHP', bytes: 400 }],
    calendar: [],
  })
  expect(snapshot.projects).toHaveLength(1)
  expect(JSON.stringify(snapshot)).not.toContain('fixture')
})
it('validates calendar continuity and genuine zeros', () => {
  expect(calendar(calendarResponse)[0]).toEqual({
    date: '2025-01-01',
    count: 0,
  })
  const broken = structuredClone(calendarResponse)
  broken.data.user.contributionsCollection.contributionCalendar.weeks[0].contributionDays[1].date =
    '2025-01-01'
  expect(() => calendar(broken)).toThrow()
})
it('restores a changed slug by ID and keeps search outside the URL', () => {
  const saved = {
    activeCategories: ['AI', 'Web'],
    activeTechnologies: ['PHP', 'Python'],
    query: 'larAVEL',
    id: projects[0].id,
    scroll: 310,
  }
  const url = filterUrl(new URL('https://example.org/#katalog-proyek'), saved)
  expect(url.href).not.toContain('larAVEL')
  const initial = {
    ...saved,
    query: '',
    projects: [{ ...projects[0], slug: 'baru' }, ...projects.slice(1)],
  }
  expect(results(restore(initial, url).catalog)).toHaveLength(2)
  const state = restore(initial, url, saved)
  expect(results(state.catalog)).toHaveLength(1)
  expect(state).toMatchObject({ slug: 'baru', scroll: 310 })
  expect(restore({ ...initial, projects: [] }, url, saved).slug).toBeUndefined()
})

it('reads every REST page and combines language byte counts', async () => {
  const pages: number[] = []
  const data = Array.from({ length: 101 }, (_, i) => ({
    ...repo,
    id: i + 1,
    name: 'example-' + i,
    fork: i > 1,
  }))
  const snapshot = await sync(async (input) => {
    const url = new URL(String(input))
    if (url.pathname === '/graphql') return Response.json(calendarResponse)
    if (url.pathname.endsWith('/languages')) return Response.json({ PHP: 45 })
    if (url.pathname.endsWith('/repos')) {
      const page = Number(url.searchParams.get('page'))
      pages.push(page)
      return Response.json(data.slice((page - 1) * 100, page * 100))
    }
    return Response.json({ public_repos: data.length })
  }, 'fixture')
  expect(pages).toEqual([1, 2])
  expect(snapshot.activity).toMatchObject({
    publicRepos: 101,
    stars: 6,
    languages: [{ name: 'PHP', bytes: 90 }],
  })
  if (snapshot.activity.status !== 'ready') throw Error('missing metrics')
  expect(snapshot.activity.calendar).toHaveLength(365)
  expect(snapshot.projects).toHaveLength(0)
})
