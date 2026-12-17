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

// Adapter sementara. Perintah lainnya ditambahkan pada C04.
export function command(input: string, projects: Project[]) {
  switch (input.trim().toLowerCase()) {
    case 'help':
      return 'Perintah tersedia: help, projects'
    case 'projects':
      return projects.map((p) => p.title).join(', ') || 'Belum ada proyek.'
    default:
      return 'Perintah tidak dikenal. Ketik help.'
  }
}
