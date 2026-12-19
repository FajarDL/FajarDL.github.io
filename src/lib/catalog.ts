import { useEffect, useState, useRef } from 'react'
import type { Catalog } from '../contracts'
import { results } from './adapters'

type Filters = Omit<Catalog, 'projects'>
type Saved = Filters & { id: string; scroll: number }
const key = 'fajardl.catalog.v1'
export function filterUrl(url: URL, filters: Filters) {
  const next = new URL(url)
  for (const [key, values] of [
    ['kategori', filters.activeCategories],
    ['teknologi', filters.activeTechnologies],
  ] as const) {
    next.searchParams.delete(key)
    for (const value of new Set(values)) next.searchParams.append(key, value)
  }
  return next
}
export function restore(initial: Catalog, url: URL, saved?: unknown) {
  const state =
    saved && typeof saved === 'object' ? (saved as Partial<Saved>) : {}
  const clean = (values: unknown, valid: string[]) =>
    Array.isArray(values)
      ? [
          ...new Set(
            values.filter(
              (v): v is string => typeof v === 'string' && valid.includes(v),
            ),
          ),
        ]
      : []
  const catalog: Catalog = {
    projects: initial.projects,
    query: typeof state.query === 'string' ? state.query : initial.query,
    activeCategories: clean(
      state.activeCategories ?? url.searchParams.getAll('kategori'),
      initial.projects.flatMap((p) => p.categories),
    ),
    activeTechnologies: clean(
      state.activeTechnologies ?? url.searchParams.getAll('teknologi'),
      initial.projects.flatMap((p) => p.technologies),
    ),
  }
  const slug = results(catalog).find((p) => p.id === state.id)?.slug
  const scroll =
    slug &&
    typeof state.scroll === 'number' &&
    Number.isFinite(state.scroll) &&
    state.scroll >= 0
      ? state.scroll
      : undefined
  return { catalog, slug, scroll }
}

// One owner for both filter groups and search. Preserve SSR until hydration.
export function useCatalog(initial: Catalog) {
  const [catalog, setCatalog] = useState(initial)
  const [ready, setReady] = useState(false)
  const pending = useRef<ReturnType<typeof restore> | null>(null)
  useEffect(() => {
    let saved: unknown
    try {
      const raw = sessionStorage.getItem(key)
      if (
        raw &&
        (location.hash === '#katalog-proyek' ||
          performance
            .getEntriesByType('navigation')
            .some(
              (n) => (n as PerformanceNavigationTiming).type === 'back_forward',
            ))
      )
        saved = JSON.parse(raw)
    } catch {
      /* Storage is optional. */
    }
    const restored = restore(initial, new URL(location.href), saved)
    if (saved) pending.current = restored
    setCatalog(restored.catalog)
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    const url = filterUrl(new URL(location.href), catalog)
    if (url.href !== location.href) history.replaceState(history.state, '', url)
    const remember = (e: MouseEvent) => {
      if (
        !(e.target instanceof Element) ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      )
        return
      const link = e.target.closest('a')
      if (!link || link.origin !== location.origin) return
      const project = catalog.projects.find(
        (p) => link.pathname === '/projects/' + p.slug + '/',
      )
      if (!project) return
      const { activeCategories, activeTechnologies, query } = catalog
      try {
        sessionStorage.setItem(
          key,
          JSON.stringify({
            id: project.id,
            activeCategories,
            activeTechnologies,
            query,
            scroll: window.scrollY,
          }),
        )
      } catch {
        /* Native fragment navigation still works. */
      }
    }
    document.addEventListener('click', remember, true)
    const frame = requestAnimationFrame(() => {
      const saved = pending.current
      if (!saved) return
      pending.current = null
      try {
        sessionStorage.removeItem(key)
      } catch {
        /* No storage. */
      }
      const card = saved.slug ? document.getElementById(saved.slug) : null
      const target =
        card?.querySelector<HTMLAnchorElement>('h3 a') ??
        document.querySelector<HTMLElement>('#katalog-proyek h2')
      if (!target) return
      target.tabIndex = card ? 0 : -1
      target.focus({ preventScroll: true })
      if (saved.scroll !== undefined)
        window.scrollTo({ top: saved.scroll, behavior: 'instant' })
      const rect = target.getBoundingClientRect()
      if (rect.top < 72 || rect.bottom > innerHeight)
        target.scrollIntoView({ block: 'center', behavior: 'instant' })
    })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('click', remember, true)
    }
  }, [catalog, ready])
  const update = (patch: Partial<Filters>) =>
    setCatalog((current) => ({ ...current, ...patch }))
  const reset = () =>
    update({ query: '', activeCategories: [], activeTechnologies: [] })
  return { catalog, found: results(catalog), update, reset }
}
