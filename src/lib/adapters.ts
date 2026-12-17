import { interactions } from './interactions'
import type { Activity, Catalog, Project } from '../contracts'

export function results({
  projects,
  activeCategories,
  activeTechnologies,
  query,
}: Catalog) {
  const term = query.trim().toLowerCase()
  const matches = (active: string[], values: string[]) =>
    active.length === 0 || active.some((value) => values.includes(value))
  return projects.filter(
    (p) =>
      matches(activeCategories, p.categories) &&
      matches(activeTechnologies, p.technologies) &&
      [p.title, p.summary, ...p.categories, ...p.technologies].some((value) =>
        value.toLowerCase().includes(term),
      ),
  )
}

export function activitySummary(data: Activity): string {
  switch (data.status) {
    case 'loading':
      return 'Memuat aktivitas…'
    case 'empty':
      return 'Belum ada aktivitas.'
    case 'unavailable':
      return 'Aktivitas belum tersedia.'
    case 'ready':
    case 'stale':
      return [
        data.status === 'stale' ? 'Arsip' : 'Diperbarui',
        data.fetchedAt,
        '·',
        data.publicRepos,
        'repo publik ·',
        data.stars,
        'bintang',
      ].join(' ')
  }
}

// Compatibility for the original text-only form until G04 consumes Reply.
export function command(input: string, projects: Project[]) {
  const reply = interactions.run(input, projects)
  if (
    reply.action === 'navigate' &&
    reply.href &&
    typeof window !== 'undefined'
  )
    window.location.assign(reply.href)
  return reply.text
}
