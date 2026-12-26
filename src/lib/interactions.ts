import type { BadgeEvents, Preferences, Project } from '../contracts'
import { commands, parseCommand, type Reply } from './terminal'

export const badges = {
  core: 'Kontak Pertama',
  curiosity: 'Rasa Ingin Tahu',
  explorer: 'Penjelajah',
  hunter: 'Pemburu Proyek',
  collector: 'Kolektor',
  terminal: 'Akses Terminal',
  expert: 'Ahli Perintah',
  returning: 'Selamat Kembali',
} as const
type Badge = keyof typeof badges
type Quality = Preferences['qualityRequested']
type Store = Pick<Storage, 'getItem' | 'setItem'>
type Progress = {
  earned: Badge[]
  skills: string[]
  modules: string[]
  projects: string[]
  commands: string[]
  quality: Quality
  visited: boolean
}
type Scope = { projects: string[]; skills: string[]; modules: string[] }
const key = 'fajardl.progress.v1'
const sessionKey = 'fajardl.session.v1'
const isQuality = (q: unknown): q is Quality =>
  q === 'auto' || q === 'low' || q === 'medium' || q === 'high'
function read(store?: Store): Progress {
  let raw: Partial<Progress> = {}
  try {
    raw = JSON.parse(store?.getItem(key) ?? '{}') ?? {}
  } catch {
    /* Corrupt or unavailable storage. */
  }
  function ids(values: unknown) {
    return Array.isArray(values)
      ? [
          ...new Set(
            values.filter(
              (v): v is string => typeof v === 'string' && v.length > 0,
            ),
          ),
        ]
      : []
  }
  return {
    earned: ids(raw.earned).filter((v): v is Badge => Object.hasOwn(badges, v)),
    skills: ids(raw.skills),
    modules: ids(raw.modules),
    projects: ids(raw.projects),
    commands: ids(raw.commands).filter((v) => commands.some((c) => c === v)),
    quality: isQuality(raw.quality) ? raw.quality : 'auto',
    visited: raw.visited === true,
  }
}
export function createInteractions(local?: Store, session?: Store) {
  const state = read(local ?? session)
  const firstVisit = !state.visited
  const pending = new Set<Badge>()
  const noticeKey = 'fajardl.notices.v1'
  function collectNotices() {
    try {
      const ids: unknown = JSON.parse(session?.getItem(noticeKey) ?? '[]')
      if (Array.isArray(ids))
        for (const id of ids) if (state.earned.includes(id)) pending.add(id)
    } catch {
      /* Ignore invalid queues. */
    }
  }
  function writeNotices() {
    try {
      session?.setItem(noticeKey, JSON.stringify([...pending]))
    } catch {
      /* Memory only. */
    }
  }
  collectNotices()
  let scope: Scope = { projects: [], skills: [], modules: [] }
  let started = false
  const listeners = new Set<(newBadges: Badge[]) => void>()
  const save = (added: Badge[] = []) => {
    try {
      const storage = local ?? session
      storage?.setItem(key, JSON.stringify(state))
    } catch {
      local = undefined
    }
    if (added.length) {
      for (const id of added) pending.add(id)
      writeNotices()
    }
    for (const fn of listeners) fn(added)
  }
  function track<K extends keyof BadgeEvents>(event: K, value: BadgeEvents[K]) {
    const added: Badge[] = []
    function award(id: Badge) {
      if (!state.earned.includes(id)) {
        state.earned.push(id)
        added.push(id)
      }
    }
    let changed = false
    function remember(list: string[], allowed: readonly string[]) {
      if (
        typeof value !== 'string' ||
        !allowed.includes(value) ||
        list.includes(value)
      )
        return
      list.push(value)
      changed = true
    }
    switch (event) {
      case 'core:activate':
        award('core')
        break
      case 'terminal:open':
        award('terminal')
        break
      case 'session:return':
        award('returning')
        break
      case 'skill:open':
        remember(state.skills, scope.skills)
        if (state.skills.length >= 3) award('curiosity')
        break
      case 'module:seen':
        remember(state.modules, scope.modules)
        if (
          scope.modules.length &&
          scope.modules.every((id) => state.modules.includes(id))
        )
          award('explorer')
        break
      case 'project:view':
        remember(state.projects, scope.projects)
        if (typeof value === 'string' && scope.projects.includes(value)) {
          award('hunter')
          if (
            scope.projects.length &&
            scope.projects.every((id) => state.projects.includes(id))
          )
            award('collector')
        }
        break
      case 'command:accepted':
        remember(state.commands, commands)
        if (state.commands.length >= 5) award('expert')
        break
    }
    if (changed || added.length) save(added)
    return added
  }
  function start(data: Scope, current?: string) {
    scope = data
    if (!started) {
      started = true
      let returning = false
      try {
        if (session) {
          const fresh = session.getItem(sessionKey) === null
          session.setItem(sessionKey, '1')
          returning = state.visited && fresh
        }
      } catch {
        /* Do not guess a new session on refresh. */
      }
      state.visited = true
      if (returning) track('session:return', null)
      else save()
    }
    if (current) track('project:view', current)
  }
  function run(input: string, projects: Project[]): Reply {
    const reply = parseCommand(
      input,
      projects,
      state.earned.map((id) => badges[id]),
    )
    if (reply.name) track('command:accepted', reply.name)
    if (reply.name === 'achievements')
      return parseCommand(
        input,
        projects,
        state.earned.map((id) => badges[id]),
      )
    return reply
  }
  return {
    firstVisit,
    takeNotices() {
      const ids = [...pending]
      pending.clear()
      writeNotices()
      return ids
    },
    refresh() {
      const latest = read(local ?? session)
      if (!latest.visited) return
      Object.assign(state, latest)
      pending.clear()
      collectNotices()
      for (const fn of listeners) fn([])
    },
    start,
    track,
    run,
    snapshot: () => ({
      ...state,
      earned: [...state.earned],
      skills: [...state.skills],
      modules: [...state.modules],
      projects: [...state.projects],
      commands: [...state.commands],
    }),
    subscribe(fn: (added: Badge[]) => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    setQuality(value: Quality) {
      if (isQuality(value) && state.quality !== value) {
        state.quality = value
        save()
      }
    },
  }
}
function storage(name: 'localStorage' | 'sessionStorage') {
  try {
    return typeof window === 'undefined' ? undefined : window[name]
  } catch {
    return undefined
  }
}
export const interactions = createInteractions(
  storage('localStorage'),
  storage('sessionStorage'),
)
