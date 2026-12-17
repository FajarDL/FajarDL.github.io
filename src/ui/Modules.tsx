import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  Activity,
  Catalog,
  DetailProps,
  Preferences,
  TerminalProps,
} from '../contracts'
import { activitySummary } from '../lib/adapters'
import { useCatalog } from '../lib/catalog'
import { badges, interactions } from '../lib/interactions'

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

export function StaticCoreButton() {
  const [pulseCount, setPulseCount] = useState(0)

  return (
    <button
      type="button"
      onClick={() => {
        setPulseCount((c) => c + 1)
        interactions.track('core:activate', null)
      }}
      className="group relative flex w-full flex-col items-center justify-center rounded-[18px] border border-[#b9a3ff]/15 bg-[#0d0d16]/75 p-4 text-center transition hover:border-[#8b5cf6]/50"
      aria-label="Aktifkan inti sistem statis"
    >
      <svg
        className={`core-svg-animated h-44 w-44 max-w-full transition-transform duration-300 ${
          pulseCount > 0 ? 'scale-105' : ''
        }`}
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="100"
          cy="100"
          r="78"
          stroke="rgba(185,163,255,0.24)"
          strokeDasharray="4 6"
        />
        <polygon
          points="100,26 164,63 164,137 100,174 36,137 36,63"
          stroke="#8B5CF6"
          strokeWidth="1.6"
          fill="rgba(139,92,246,0.08)"
        />
        <polygon
          points="100,48 144,74 144,126 100,152 56,126 56,74"
          stroke="#22D3EE"
          strokeWidth="1.2"
          fill="rgba(34,211,238,0.06)"
        />
        <circle
          cx="100"
          cy="100"
          r="18"
          fill="#B9A3FF"
          fillOpacity="0.28"
          stroke="#F5F5FA"
          strokeWidth="1.2"
        />
      </svg>
      <span className="mt-2 font-mono text-[11px] text-[#b9a3ff]">
        {pulseCount > 0
          ? `Inti diaktifkan (${pulseCount}×)`
          : 'Ketuk atau tekan Enter untuk mengaktifkan inti'}
      </span>
    </button>
  )
}

export function AchievementsPanel() {
  const [earned, setEarned] = useState<string[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const badgeEntries = Object.entries(badges) as [keyof typeof badges, string][]

  useEffect(() => {
    const sync = () => {
      const snap = interactions.snapshot()
      setEarned(snap.earned)
      const notices = interactions.takeNotices()
      if (notices.length > 0) {
        const lastId = notices[notices.length - 1] as keyof typeof badges
        const lastTitle = badges[lastId]
        if (lastTitle) setNotice(`Lencana terbuka: ${lastTitle}`)
      }
    }
    sync()
    return interactions.subscribe(sync)
  }, [])

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-[#f5f5fa]">
          Pencapaian Pengunjung
        </h2>
        <span className="font-mono text-xs text-[#b9a3ff]">
          {earned.length} / {badgeEntries.length} terbuka
        </span>
      </div>
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#fbbf24]/40 bg-[#211e35] px-3.5 py-2 font-mono text-xs text-[#fbbf24]"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[#a6a4bc] hover:text-[#f5f5fa]"
            aria-label="Tutup pemberitahuan lencana"
          >
            ✕
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {badgeEntries.map(([id, title]) => {
          const unlocked = earned.includes(id)
          return (
            <div
              key={id}
              className={`rounded-xl border p-3 transition ${
                unlocked
                  ? 'border-[#fbbf24]/45 bg-[#211e35]'
                  : 'border-[#b9a3ff]/10 bg-[#0d0d16]/60 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#f5f5fa]">
                  {title}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                    unlocked
                      ? 'bg-[#fbbf24]/15 text-[#fbbf24]'
                      : 'bg-white/5 text-[#a6a4bc]'
                  }`}
                >
                  {unlocked ? 'Terbuka' : 'Terkunci'}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function Terminal({ projects }: TerminalProps) {
  const [open, setOpen] = useState(false)
  const [reply, setReply] = useState<{
    text: string
    href?: string
    action?: string
  }>({ text: '' })
  const [history, setHistory] = useState<
    { cmd: string; text: string; href?: string }[]
  >([])
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      interactions.track('terminal:open', null)
      inputRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 't' && !typing) {
        e.preventDefault()
        if (open) {
          setOpen(false)
          triggerRef.current?.focus()
        } else {
          setOpen(true)
        }
      } else if (e.key === 'Escape' && open) {
        e.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Buka terminal"
          className="inline-flex items-center gap-2 rounded-xl border border-[#b9a3ff]/20 bg-[#0d0d16] px-3.5 py-2 font-mono text-xs text-[#f5f5fa] hover:border-[#8b5cf6]"
        >
          <span aria-hidden="true">&gt;_</span>
          <span>Buka terminal</span>
          <span className="hidden rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-[#a6a4bc] sm:inline">
            Alt+Shift+T
          </span>
        </button>
      </div>

      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const line = String(new FormData(e.currentTarget).get('line') ?? '')
            const res = interactions.run(line, projects)
            if (res.action === 'clear') {
              setHistory([])
              setReply({ text: '' })
              e.currentTarget.reset()
              return
            }
            if (res.action === 'exit') {
              setOpen(false)
              triggerRef.current?.focus()
              return
            }
            if (res.action === 'navigate' && res.href) {
              window.location.assign(res.href)
              return
            }
            setReply({ text: res.text, href: res.href, action: res.action })
            if (line.trim()) {
              setHistory((prev) => [
                ...prev.slice(-4),
                { cmd: line, text: res.text, href: res.href },
              ])
            }
            e.currentTarget.reset()
          }}
          className="min-w-0 space-y-3 rounded-[18px] border border-[#b9a3ff]/15 bg-[#0d0d16] p-4 font-mono text-sm"
        >
          {history.length > 0 && (
            <div className="min-w-0 space-y-1 border-b border-[#b9a3ff]/10 pb-2 text-xs text-[#a6a4bc] [overflow-wrap:anywhere]">
              {history.map((item, idx) => (
                <div key={idx} className="min-w-0">
                  <span className="text-[#b9a3ff]">&gt; {item.cmd}</span>
                  <div className="pl-3 text-[#f5f5fa]/85">{item.text}</div>
                </div>
              ))}
            </div>
          )}
          <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center">
            <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-[#b9a3ff] sm:flex-row sm:items-center">
              <span className="shrink-0">Terminal</span>
              <input
                ref={inputRef}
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
          <output className="block min-h-[1.25rem] min-w-0 text-xs text-[#22d3ee] [overflow-wrap:anywhere]">
            {reply.action === 'link' && reply.href ? (
              <a
                href={reply.href}
                target="_blank"
                rel="noreferrer"
                className="text-[#22d3ee] underline"
              >
                {reply.text}
              </a>
            ) : (
              reply.text
            )}
          </output>
        </form>
      )}
    </div>
  )
}

export function GraphicsControl({ preferences }: { preferences: Preferences }) {
  const [quality, setQuality] = useState(preferences.qualityRequested)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const sync = () => setQuality(interactions.snapshot().quality)
    sync()
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener?.('change', onChange)
    const unsub = interactions.subscribe(sync)
    return () => {
      mq.removeEventListener?.('change', onChange)
      unsub()
    }
  }, [])

  const effective =
    reduced || quality === 'low' ? 'low' : quality === 'auto' ? 'high' : quality

  return (
    <div className="space-y-2 rounded-xl border border-[#b9a3ff]/15 bg-[#0d0d16]/75 px-3.5 py-2.5 text-xs text-[#a6a4bc]">
      <div className="flex items-center justify-between gap-2">
        <span>Kualitas grafis</span>
        <span className="font-mono text-[#b9a3ff]">
          Efektif: {effective}
          {reduced ? ' (Minim Gerak)' : ''}
        </span>
      </div>
      <div
        className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
        role="group"
        aria-label="Kualitas grafis"
      >
        {(
          [
            ['auto', 'Otomatis'],
            ['high', 'Tinggi'],
            ['medium', 'Sedang'],
            ['low', 'Rendah'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            aria-pressed={quality === val}
            onClick={() => {
              interactions.setQuality(val)
              setQuality(val)
            }}
            className={`rounded-lg border px-2 py-1 font-mono text-[11px] transition ${
              quality === val
                ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-[#f5f5fa]'
                : 'border-[#b9a3ff]/15 bg-[#151522] text-[#a6a4bc]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function LightweightCursor() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const check = () => {
      const fine = window.matchMedia('(pointer: fine)').matches
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      const low = interactions.snapshot().quality === 'low'
      setEnabled(fine && !reduced && !low)
    }
    check()
    const unsub = interactions.subscribe(check)
    return unsub
  }, [])

  useEffect(() => {
    if (!enabled) {
      setPos(null)
      return
    }
    const onMove = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY })
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [enabled])

  if (!enabled || !pos) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 hidden h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#b9a3ff]/60 bg-[#8b5cf6]/15 md:block"
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
    />
  )
}
