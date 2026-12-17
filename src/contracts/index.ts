export interface Project {
  id: string
  slug: string
  title: string
  summary: string
  repoUrl: string
  categories: string[]
  technologies: string[]
  featured: boolean
  demoUrl?: string
  image?: string
  alt?: string
  problem?: string
  solution?: string
  role?: string
  challenges?: string
  lessons?: string
}

export interface Catalog {
  projects: Project[]
  activeCategories: string[]
  activeTechnologies: string[]
  query: string
}

interface Metrics {
  publicRepos: number
  stars: number
  languages: { name: string; bytes: number }[]
  recent: { title: string; url: string; date: string }[]
  calendar: { date: string; count: number }[]
}

export type Activity =
  | ({ status: 'ready' | 'stale'; fetchedAt: string } & Metrics)
  | { status: 'loading' | 'unavailable'; fetchedAt: null }
  | { status: 'empty'; fetchedAt: string }

export interface PublicVisits {
  visits: number
  periodStart: string
  periodEndExclusive: string
  updatedAt: string
  estimated: boolean
}

export type Quality = 'high' | 'medium' | 'low'
export interface Preferences {
  qualityRequested: Quality | 'auto'
  qualityEffective: Quality
}

export interface HomeProps {
  name: string
  catalog: Catalog
  activity: Activity
  visits?: PublicVisits
  preferences: Preferences
}
export interface DetailProps {
  project: Project
}
export interface TerminalProps {
  projects: Project[]
}

export interface BadgeEvents {
  'core:activate': null
  'skill:open': string
  'module:seen': string
  'project:view': string
  'terminal:open': null
  'command:accepted': string
  'session:return': null
}
