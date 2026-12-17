import { useMemo, useRef, useState } from 'react'
import type {
  Activity,
  Catalog,
  DetailProps,
  Preferences,
  TerminalProps,
} from '../contracts'
import { activitySummary, command } from '../lib/adapters'
import { useCatalog } from '../lib/catalog'

function formatWib(iso: string): string {
  try {
    return (
      new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Jakarta',
      }).format(new Date(iso)) + ' WIB'
    )
  } catch {
    return iso
  }
}

function heatLevel(count: number): string {
  if (count <= 0) return 'bg-white/5 border-[#b9a3ff]/10'
  if (count <= 2) return 'bg-[#8b5cf6]/30 border-[#8b5cf6]/40'
  if (count <= 5) return 'bg-[#8b5cf6]/60 border-[#8b5cf6]/70'
  return 'bg-[#22d3ee]/75 border-[#22d3ee]'
}

export function ProjectDetail({ project }: DetailProps) {
  return (
    <article
      id={project.slug}
      className="flex flex-col justify-between gap-4 rounded-[18px] border border-[#b9a3ff]/15 bg-[#211e35]/70 p-5 transition hover:border-[#8b5cf6]/50"
    >
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-bold text-[#f5f5fa]">
            <a
              href={`/projects/${project.slug}/`}
              className="text-[#f5f5fa] no-underline hover:text-[#b9a3ff]"
            >
              {project.title} <span aria-hidden="true">→</span>
            </a>
          </h3>
          {project.featured && (
            <span className="rounded-full border border-[#fbbf24]/30 bg-[#fbbf24]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#fbbf24]">
              Sorotan
            </span>
          )}
        </div>
        <p className="text-sm leading-relaxed text-[#a6a4bc]">
          {project.summary}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[#b9a3ff]/15 bg-white/5 px-2.5 py-0.5 font-mono text-xs text-[#f5f5fa]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2 text-sm">
        <a
          href={`/projects/${project.slug}/`}
          className="inline-flex items-center rounded-xl bg-[#8b5cf6] px-3.5 py-1.5 font-semibold text-white no-underline hover:bg-[#7c3aed]"
        >
          Studi kasus
        </a>
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center rounded-xl border border-[#8b5cf6]/40 bg-[#151522] px-3.5 py-1.5 font-medium text-[#b9a3ff] no-underline hover:bg-[#8b5cf6]/15"
        >
          Kode sumber
        </a>
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-xl border border-[#22d3ee]/35 bg-[#151522] px-3.5 py-1.5 font-medium text-[#22d3ee] no-underline hover:bg-[#22d3ee]/10"
          >
            Demo
          </a>
        )}
      </div>
    </article>
  )
}

export function ProjectCatalog({ catalog }: { catalog: Catalog }) {
  const { catalog: state, found, update, reset } = useCatalog(catalog)

  const categories = useMemo(
    () => Array.from(new Set(catalog.projects.flatMap((p) => p.categories))),
    [catalog.projects],
  )
  const technologies = useMemo(
    () => Array.from(new Set(catalog.projects.flatMap((p) => p.technologies))),
    [catalog.projects],
  )

  const toggleItem = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

  const hasFilter =
    state.query.trim().length > 0 ||
    state.activeCategories.length > 0 ||
    state.activeTechnologies.length > 0

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-2xl font-bold text-[#f5f5fa]">Proyek</h2>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#a6a4bc] sm:flex-row sm:items-center">
          <span>Cari proyek</span>
          <input
            type="search"
            value={state.query}
            onChange={(e) => update({ query: e.currentTarget.value })}
            placeholder="Cari judul atau teknologi..."
            className="w-full rounded-xl border border-[#b9a3ff]/20 bg-[#0d0d16] px-3 py-2 text-sm text-[#f5f5fa] placeholder-[#a6a4bc]/60 sm:w-64"
          />
        </label>
      </div>

      {(categories.length > 0 || technologies.length > 0) && (
        <div className="space-y-2.5 rounded-xl border border-[#b9a3ff]/10 bg-[#0d0d16]/60 p-3.5">
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-[#a6a4bc]">
                Kategori:
              </span>
              {categories.map((cat) => {
                const pressed = state.activeCategories.includes(cat)
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() =>
                      update({
                        activeCategories: toggleItem(
                          state.activeCategories,
                          cat,
                        ),
                      })
                    }
                    className={`rounded-full border px-2.5 py-1 font-mono text-xs transition ${
                      pressed
                        ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-[#f5f5fa]'
                        : 'border-[#b9a3ff]/15 bg-white/5 text-[#a6a4bc] hover:border-[#8b5cf6]/40'
                    }`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>
          )}

          {technologies.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-[#a6a4bc]">
                Teknologi:
              </span>
              {technologies.map((tech) => {
                const pressed = state.activeTechnologies.includes(tech)
                return (
                  <button
                    key={tech}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() =>
                      update({
                        activeTechnologies: toggleItem(
                          state.activeTechnologies,
                          tech,
                        ),
                      })
                    }
                    className={`rounded-full border px-2.5 py-1 font-mono text-xs transition ${
                      pressed
                        ? 'border-[#22d3ee] bg-[#22d3ee]/15 text-[#f5f5fa]'
                        : 'border-[#b9a3ff]/15 bg-white/5 text-[#a6a4bc] hover:border-[#22d3ee]/40'
                    }`}
                  >
                    {tech}
                  </button>
                )
              })}
            </div>
          )}

          {hasFilter && found.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={reset}
                className="rounded-lg border border-[#b9a3ff]/20 bg-[#151522] px-3 py-1 font-mono text-xs text-[#b9a3ff] hover:border-[#8b5cf6]"
              >
                Hapus filter
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {found.map((project) => (
          <ProjectDetail key={project.id} project={project} />
        ))}
      </div>

      {!found.length && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#b9a3ff]/15 bg-[#0d0d16]/70 px-4 py-3 text-sm text-[#a6a4bc]"
        >
          <span>Tidak ada proyek yang cocok.</span>
          {hasFilter && (
            <button
              type="button"
              onClick={reset}
              className="rounded-lg border border-[#8b5cf6]/40 bg-[#151522] px-3 py-1 font-mono text-xs text-[#b9a3ff]"
            >
              Hapus filter
            </button>
          )}
        </div>
      )}
    </section>
  )
}

export function ActivityPanel({ activity }: { activity: Activity }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const cellRefs = useRef<(HTMLSpanElement | null)[]>([])

  if (activity.status !== 'ready' && activity.status !== 'stale') {
    return (
      <div className="rounded-xl border border-[#b9a3ff]/15 bg-[#0d0d16]/75 px-4 py-3 font-mono text-xs text-[#a6a4bc]">
        {activitySummary(activity)}
      </div>
    )
  }

  const totalBytes = activity.languages.reduce((sum, l) => sum + l.bytes, 0)
  const activeDay = activity.calendar[activeIdx]

  const moveFocus = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(activity.calendar.length - 1, nextIdx))
    setActiveIdx(clamped)
    cellRefs.current[clamped]?.focus()
  }

  return (
    <div className="space-y-4 rounded-xl border border-[#b9a3ff]/15 bg-[#0d0d16]/75 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#b9a3ff]/10 pb-3">
        <div>
          <p className="font-mono text-xs text-[#b9a3ff]">
            Dasbor Aktivitas GitHub · Akun Publik
          </p>
          <p className="font-mono text-[11px] text-[#a6a4bc]">
            {activity.status === 'stale' ? 'Arsip · ' : 'Sinkronisasi · '}
            {formatWib(activity.fetchedAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 font-mono text-xs">
          <span className="rounded-lg border border-[#b9a3ff]/15 bg-[#151522] px-3 py-1.5 text-[#f5f5fa]">
            Repo publik: <strong>{activity.publicRepos}</strong>
          </span>
          <span className="rounded-lg border border-[#fbbf24]/25 bg-[#151522] px-3 py-1.5 text-[#fbbf24]">
            Bintang: <strong>{activity.stars}</strong>
          </span>
        </div>
      </div>

      {activity.calendar.length > 0 ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#a6a4bc]">
            <span>Kalender kontribusi 12 bulan</span>
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#b9a3ff]/10 bg-white/5" />
                <span>0</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#8b5cf6]/40 bg-[#8b5cf6]/30" />
                <span>1–2</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#8b5cf6]/70 bg-[#8b5cf6]/60" />
                <span>3–5</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#22d3ee] bg-[#22d3ee]/75" />
                <span>6+ kontribusi</span>
              </span>
            </span>
          </div>
          <div
            className="flex max-w-full gap-1 overflow-x-auto pb-1"
            role="grid"
            aria-label="Heatmap kontribusi 12 bulan"
          >
            {Array.from(
              { length: Math.ceil(activity.calendar.length / 7) },
              (_, weekIdx) => {
                const start = weekIdx * 7
                const week = activity.calendar.slice(start, start + 7)
                return (
                  <div
                    key={week[0]?.date ?? weekIdx}
                    role="row"
                    className="flex flex-col gap-1"
                  >
                    {week.map((day, dayOffset) => {
                      const idx = start + dayOffset
                      return (
                        <span
                          key={day.date}
                          ref={(el) => {
                            cellRefs.current[idx] = el
                          }}
                          role="gridcell"
                          tabIndex={idx === activeIdx ? 0 : -1}
                          title={`${day.date}: ${day.count} kontribusi`}
                          aria-label={`${day.date}: ${day.count} kontribusi`}
                          onFocus={() => setActiveIdx(idx)}
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => setActiveIdx(idx)}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowRight') {
                              e.preventDefault()
                              moveFocus(idx + 7)
                            } else if (e.key === 'ArrowLeft') {
                              e.preventDefault()
                              moveFocus(idx - 7)
                            } else if (e.key === 'ArrowDown') {
                              e.preventDefault()
                              moveFocus(idx + 1)
                            } else if (e.key === 'ArrowUp') {
                              e.preventDefault()
                              moveFocus(idx - 1)
                            }
                          }}
                          className={`h-3 w-3 rounded-[3px] border ${heatLevel(day.count)}`}
                        />
                      )
                    })}
                  </div>
                )
              },
            )}
          </div>
          {activeDay && (
            <p className="font-mono text-[11px] text-[#b9a3ff]" role="status">
              Terpilih: {activeDay.date} · {activeDay.count} kontribusi
            </p>
          )}
        </div>
      ) : (
        <p className="font-mono text-xs text-[#a6a4bc]">
          Grafik kontribusi 12 bulan belum tersedia.
        </p>
      )}

      {activity.languages.length > 0 && (
        <div className="space-y-2">
          <p className="font-mono text-[11px] text-[#a6a4bc]">
            Distribusi bahasa (byte kode)
          </p>
          <div className="flex flex-wrap gap-2">
            {activity.languages.map((lang) => {
              const pct =
                totalBytes > 0 ? Math.round((lang.bytes / totalBytes) * 100) : 0
              return (
                <span
                  key={lang.name}
                  className="rounded-lg border border-[#b9a3ff]/15 bg-[#151522] px-2.5 py-1 font-mono text-xs text-[#f5f5fa]"
                >
                  {lang.name} · {pct}%
                </span>
              )
            })}
          </div>
        </div>
      )}

      {activity.recent.length > 0 && (
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] text-[#a6a4bc]">
            Repositori dengan push terkini
          </p>
          <ul className="space-y-1 font-mono text-xs">
            {activity.recent.map((repo) => (
              <li
                key={repo.url}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#b9a3ff]"
                >
                  {repo.title}
                </a>
                <span className="text-[#a6a4bc]">{formatWib(repo.date)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export function Terminal({ projects }: TerminalProps) {
  const [reply, setReply] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setReply(
          command(String(new FormData(e.currentTarget).get('line')), projects),
        )
      }}
      className="space-y-3 rounded-[18px] border border-[#b9a3ff]/15 bg-[#0d0d16] p-4 font-mono text-sm"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-[#b9a3ff] sm:flex-row sm:items-center">
          <span className="shrink-0">Terminal</span>
          <input
            name="line"
            placeholder="help"
            autoComplete="off"
            className="w-full min-w-0 flex-1 rounded-lg border border-[#b9a3ff]/20 bg-[#151522] px-3 py-2 text-sm text-[#f5f5fa]"
          />
        </label>
        <button
          type="submit"
          className="w-full shrink-0 rounded-lg bg-[#8b5cf6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7c3aed] sm:w-auto"
        >
          Jalankan
        </button>
      </div>
      <output className="block min-h-[1.25rem] text-xs text-[#22d3ee]">
        {reply}
      </output>
    </form>
  )
}

export function GraphicsControl({ preferences }: { preferences: Preferences }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border border-[#b9a3ff]/15 bg-[#0d0d16]/75 px-3.5 py-2.5 text-xs text-[#a6a4bc]">
      <span>Kualitas grafis</span>
      <select
        disabled
        defaultValue={preferences.qualityRequested}
        className="rounded-lg border border-[#b9a3ff]/20 bg-[#151522] px-2.5 py-1 font-mono text-xs text-[#f5f5fa]"
      >
        <option value="auto">Otomatis</option>
        <option value="high">Tinggi</option>
        <option value="medium">Sedang</option>
        <option value="low">Rendah</option>
      </select>
    </label>
  )
}
