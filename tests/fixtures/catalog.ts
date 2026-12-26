import type { Activity, Catalog } from '../../src/contracts'
import { timai } from '../../src/data/timai'
export const catalog: Catalog = {
  projects: [timai],
  activeCategories: [],
  activeTechnologies: [],
  query: '',
}
export const empty: Catalog = { ...catalog, projects: [] }
const snapshot = {
  fetchedAt: '2026-01-01T00:00:00Z',
  publicRepos: 1,
  stars: 0,
  languages: [],
  recent: [],
  calendar: [],
}
export const activity = {
  loading: { status: 'loading', fetchedAt: null },
  unavailable: { status: 'unavailable', fetchedAt: null },
  empty: { status: 'empty', fetchedAt: snapshot.fetchedAt },
  stale: { status: 'stale', ...snapshot },
  ready: { status: 'ready', ...snapshot },
} satisfies Record<Activity['status'], Activity>
