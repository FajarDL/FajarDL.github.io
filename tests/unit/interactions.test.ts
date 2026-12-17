import { it, expect } from 'vitest'
import { badges, createInteractions } from '../../src/lib/interactions'
import { commands, parseCommand } from '../../src/lib/terminal'
import { projects } from '../../src/data/projects'
const scope = {
  projects: projects.map((p) => p.id),
  skills: ['PHP', 'Laravel', 'React'],
  modules: ['profile', 'catalog'],
}
function store() {
  const values = new Map<string, string>()
  return {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => {
      values.set(k, v)
    },
    values,
  }
}
it('only accepts the eleven local commands and real catalog slugs', () => {
  for (const name of commands) {
    expect(
      parseCommand(name === 'open' ? ' OPEN   TimAI-API ' : name, projects)
        .name,
    ).toBe(name)
  }
  for (const input of [
    '',
    'unknown',
    'help extra',
    'open',
    'open ../test',
    'open https://example.org',
    'open timai-api extra',
    'open missing',
  ]) {
    expect(parseCommand(input, projects).name).toBeUndefined()
  }
  expect(parseCommand('open timai-api', projects)).toMatchObject({
    action: 'navigate',
    href: '/projects/timai-api/',
  })
  expect(parseCommand('open timai-api', []).href).toBeUndefined()
  expect(parseCommand('github', projects).href).toBe(
    'https://github.com/FajarDL',
  )
  expect(parseCommand('linkedin', projects).href).toContain(
    '/in/fajar-daya-lutfiana-524550330/',
  )
  expect(parseCommand('clear', projects).action).toBe('clear')
  expect(parseCommand('exit', projects).action).toBe('exit')
  expect(parseCommand('skills', projects).text).toContain('PHP')
})
it('earns all eight badges once, including a new session but not refresh', () => {
  const local = store(),
    session = store(),
    a = createInteractions(local, session)
  const seen: string[] = []
  const stop = a.subscribe((ids) => seen.push(...ids))
  a.start(scope)
  for (let i = 0; i < 2; i++) {
    a.track('core:activate', null)
    a.track('terminal:open', null)
    for (const id of scope.skills) a.track('skill:open', id)
    for (const id of scope.modules) a.track('module:seen', id)
    for (const id of scope.projects) a.track('project:view', id)
    for (const name of ['help', 'skills', 'projects', 'github', 'achievements'])
      a.run(name, projects)
  }
  expect(new Set(seen).size).toBe(7)
  expect(seen).toHaveLength(7)
  stop()
  const refresh = createInteractions(local, session)
  refresh.start(scope)
  expect(refresh.snapshot().earned).not.toContain('returning')
  const back = createInteractions(local, store())
  back.start(scope)
  expect(back.snapshot().earned.sort()).toEqual(Object.keys(badges).sort())
  expect(back.run('achievements', projects).text).toContain('Selamat Kembali')
})
it('does not count unknown IDs, duplicate events, raw arguments or empty collections', () => {
  const local = store(),
    a = createInteractions(local, store())
  a.start({ projects: [], skills: [], modules: [] })
  a.track('project:view', 'unknown')
  a.track('module:seen', 'unknown')
  a.start(scope)
  for (let i = 0; i < 5; i++) {
    a.track('skill:open', 'PHP')
    a.track('skill:open', 'fake')
    a.run('open timai-api', projects)
    a.run('private-query', projects)
  }
  expect(a.snapshot().earned).toEqual([])
  expect(a.snapshot().commands).toEqual(['open'])
  expect([...local.values.values()].join()).not.toMatch(
    /timai-api|private-query/,
  )
  a.track('project:view', scope.projects[0])
  expect(a.snapshot().earned).toEqual(['hunter'])
})
it('keeps manual quality only and tolerates inaccessible or corrupt storage', () => {
  const broken = {
    getItem() {
      throw Error()
    },
    setItem() {
      throw Error()
    },
  }
  const local = store()
  local.setItem('fajardl.progress.v1', '{')
  const a = createInteractions(local, broken)
  expect(a.snapshot().quality).toBe('auto')
  a.setQuality('medium')
  expect(createInteractions(local, broken).snapshot().quality).toBe('medium')
  const memory = createInteractions(broken, broken)
  memory.start(scope, scope.projects[0])
  memory.setQuality('low')
  expect(memory.snapshot()).toMatchObject({
    quality: 'low',
    earned: ['hunter'],
  })
  expect(memory.run('projects', projects).text).toContain('TimAI API')
})

it('delivers a project notice once across pages and restores state on back navigation', () => {
  const local = store(),
    session = store()
  const home = createInteractions(local, session)
  expect(home.firstVisit).toBe(true)
  home.start(scope)
  const detail = createInteractions(local, session)
  expect(detail.firstVisit).toBe(false)
  detail.start(scope, scope.projects[0])
  home.refresh()
  expect(home.takeNotices()).toEqual(['hunter'])
  expect(home.takeNotices()).toEqual([])
  expect(createInteractions(local, session).takeNotices()).toEqual([])
})
it('uses session storage alone when persistent storage is unavailable', () => {
  const session = store()
  const a = createInteractions(undefined, session)
  a.start(scope)
  a.setQuality('high')
  const b = createInteractions(undefined, session)
  b.start(scope)
  expect(b.snapshot()).toMatchObject({ quality: 'high', earned: [] })
})
