import { expect, it } from 'vitest'
import { catalog, empty, activity } from '../fixtures/catalog'
import { activitySummary, command, results } from '../../src/lib/adapters'
it('handles an empty catalog', () => expect(results(empty)).toEqual([]))
it('matches text and combines groups', () => {
  const search = {
    ...catalog,
    query: ' laRAVEL ',
    activeCategories: ['Web', 'AI'],
    activeTechnologies: ['PHP'],
  }
  expect(results(search)).toHaveLength(1)
  expect(results({ ...search, activeTechnologies: ['React'] })).toEqual([])
  expect(results({ ...search, query: 'missing' })).toEqual([])
})
it('distinguishes missing data, empty results and zero stars', () => {
  expect(new Set(Object.values(activity).map(activitySummary)).size).toBe(5)
  expect(activitySummary(activity.ready)).toContain('0 bintang')
  expect(activitySummary(activity.stale)).toContain(activity.stale.fetchedAt)
})
it('only handles supported demo commands', () => {
  expect(command('PROJECTS', catalog.projects)).toBe('TimAI API')
  expect(command('help', [])).toContain('projects')
  expect(command('unknown', [])).toContain('tidak dikenal')
})
