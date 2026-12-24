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
import { projectPath } from '../data/projects'
import {
  qualityLabelId,
  resetAutoRecovery,
  useQualityState,
} from '../scene/quality'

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
  if (count <= 0) return 'bg-white/5 border-[#ffcb70]/10'
  if (count <= 2) return 'bg-[#ffcb70]/30 border-[#ffcb70]/40'
  if (count <= 5) return 'bg-[#ffcb70]/60 border-[#ffcb70]/70'
  return 'bg-[#22d3ee]/75 border-[#22d3ee]'
}

const PROJECT_FLOW: Record<string, string> = {
  'timai-api': 'Ruang kerja agen → Riwayat prompt → Token & estimasi biaya',
  'discord-bot': 'Perintah /tanya → Gemini → Penjelasan di kanal diskusi',
}

export function ProjectDetail({ project }: DetailProps) {
  const flowNote = PROJECT_FLOW[project.slug]
  const isFeatured = Boolean(project.featured)

  return (
    <article
      id={project.slug}
      className={
        isFeatured
          ? 'flex flex-col justify-between gap-5 border-l-2 border-[#ffcb70] bg-[#13152a]/60 py-5 pr-5 pl-5 sm:py-6 sm:pr-7 sm:pl-7'
          : 'flex flex-col justify-between gap-4 py-5 md:flex-row md:items-start md:gap-8'
      }
    >
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex min-w-0 flex-wrap items-baseline gap-3">
          <h3
            className={
              isFeatured
                ? 'min-w-0 max-w-full text-2xl font-bold tracking-tight text-[#fff8e9] [overflow-wrap:anywhere] sm:text-3xl'
                : 'min-w-0 max-w-full text-xl font-bold tracking-tight text-[#fff8e9] [overflow-wrap:anywhere]'
            }
          >
            <a
              href={`/projects/${project.slug}/`}
              className="text-[#fff8e9] no-underline hover:text-[#ffcb70]"
            >
              {project.title} <span aria-hidden="true">→</span>
            </a>
          </h3>
          {isFeatured && (
            <span className="font-mono text-[11px] tracking-wider text-[#ffcb70] uppercase">
              Sorotan utama
            </span>
          )}
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-[#c2c2d6] [overflow-wrap:anywhere] sm:text-base">
          {project.summary}
        </p>
        {flowNote && (
          <p className="font-mono text-xs text-[#22d3ee]">{flowNote}</p>
        )}
        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 font-mono text-xs text-[#c2c2d6]">
          {project.technologies.map((tech, idx) => (
            <span key={tech} className="inline-flex items-center gap-3">
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#fff8e9]/25">
                  /
                </span>
              )}
              <span className="text-[#fff8e9]/90">{tech}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3 pt-1 text-sm md:pt-0">
        <a
          href={`/projects/${project.slug}/`}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[#ffcb70] px-4 py-2 font-semibold text-[#0c0d1c] no-underline hover:bg-[#ffd98e]"
        >
          Studi kasus
        </a>
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-[#ffcb70]/35 px-3.5 py-2 font-medium text-[#ffcb70] no-underline hover:border-[#ffcb70] hover:bg-[#ffcb70]/10"
        >
          Kode sumber
        </a>
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#22d3ee]/35 px-3.5 py-2 font-medium text-[#22d3ee] no-underline hover:bg-[#22d3ee]/10"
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

  const featuredProjects = found.filter((p) => p.featured)
  const regularProjects = found.filter((p) => !p.featured)

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <p className="font-mono text-[11px] tracking-wider text-[#ffcb70]/85 uppercase">
            Karya kurasi
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-[#fff8e9] sm:text-3xl">
            Proyek
          </h2>
        </div>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#c2c2d6] sm:flex-row sm:items-center">
          <span>Cari proyek</span>
          <input
            type="search"
            value={state.query}
            onChange={(e) => update({ query: e.currentTarget.value })}
            placeholder="Cari judul atau teknologi..."
            className="w-full rounded-xl border border-[#ffcb70]/25 bg-[#13152a] px-3 py-2 text-sm text-[#fff8e9] placeholder-[#c2c2d6]/60 sm:w-64"
          />
        </label>
      </div>

      {(categories.length > 0 || technologies.length > 0) && (
        <div className="space-y-2.5 border-b border-[#fff8e9]/10 pb-4">
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-[#c2c2d6]">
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
                        ? 'border-[#ffcb70] bg-[#ffcb70]/25 text-[#fff8e9]'
                        : 'border-[#fff8e9]/15 bg-transparent text-[#c2c2d6] hover:border-[#ffcb70]/40'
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
              <span className="font-mono text-[11px] text-[#c2c2d6]">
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
                        ? 'border-[#22d3ee] bg-[#22d3ee]/15 text-[#fff8e9]'
                        : 'border-[#fff8e9]/15 bg-transparent text-[#c2c2d6] hover:border-[#22d3ee]/40'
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
                className="rounded-lg border border-[#ffcb70]/25 px-3 py-1 font-mono text-xs text-[#ffcb70] hover:border-[#ffcb70]"
              >
                Hapus filter
              </button>
            </div>
          )}
        </div>
      )}

      {featuredProjects.length > 0 && (
        <div className="space-y-4">
          {featuredProjects.map((project) => (
            <ProjectDetail key={project.id} project={project} />
          ))}
        </div>
      )}

      {regularProjects.length > 0 && (
        <div className="divide-y divide-[#fff8e9]/10 border-t border-b border-[#fff8e9]/10">
          {regularProjects.map((project) => (
            <ProjectDetail key={project.id} project={project} />
          ))}
        </div>
      )}

      {!found.length && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 border-l-2 border-[#ffcb70]/50 bg-[#13152a]/50 px-4 py-3 text-sm text-[#c2c2d6]"
        >
          <span>Tidak ada proyek yang cocok.</span>
          {hasFilter && (
            <button
              type="button"
              onClick={reset}
              className="rounded-lg border border-[#ffcb70]/40 bg-[#0c0d1c] px-3 py-1 font-mono text-xs text-[#ffcb70]"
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
      <div className="border-t border-[#fff8e9]/10 pt-4 font-mono text-xs text-[#c2c2d6]">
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
    <div className="space-y-4 border-t border-[#fff8e9]/10 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div>
          <p className="font-mono text-xs text-[#ffcb70]">
            Dasbor Aktivitas GitHub · Akun Publik
          </p>
          <p className="font-mono text-[11px] text-[#c2c2d6]">
            {activity.status === 'stale' ? 'Arsip · ' : 'Sinkronisasi · '}
            {formatWib(activity.fetchedAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-4 font-mono text-xs">
          <span className="text-[#fff8e9]">
            Repo publik: <strong>{activity.publicRepos}</strong>
          </span>
          <span className="text-[#ffcb70]">
            Bintang: <strong>{activity.stars}</strong>
          </span>
        </div>
      </div>

      {activity.calendar.length > 0 ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#c2c2d6]">
            <span>Kalender kontribusi 12 bulan</span>
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#ffcb70]/10 bg-white/5" />
                <span>0</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#ffcb70]/40 bg-[#ffcb70]/30" />
                <span>1–2</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#ffcb70]/70 bg-[#ffcb70]/60" />
                <span>3–5</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#22d3ee] bg-[#22d3ee]/75" />
                <span>6+ kontribusi</span>
              </span>
            </span>
          </div>
          <div
            className="flex max-w-full flex-col gap-1 overflow-x-auto pb-1"
            role="grid"
            aria-label="Heatmap kontribusi 12 bulan"
          >
            {Array.from({ length: 7 }, (_, rowIdx) => {
              const rowCells = []
              for (
                let weekIdx = 0;
                weekIdx * 7 + rowIdx < activity.calendar.length;
                weekIdx++
              ) {
                const idx = weekIdx * 7 + rowIdx
                const day = activity.calendar[idx]
                rowCells.push({ day, idx, weekIdx })
              }
              if (rowCells.length === 0) return null
              return (
                <div key={rowIdx} role="row" className="flex gap-1">
                  {rowCells.map(({ day, idx }) => (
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
                        const week = Math.floor(idx / 7)
                        const dayOfWeek = idx % 7
                        if (e.key === 'ArrowRight') {
                          e.preventDefault()
                          if (idx + 7 < activity.calendar.length) {
                            moveFocus(idx + 7)
                          }
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault()
                          if (idx - 7 >= 0) {
                            moveFocus(idx - 7)
                          }
                        } else if (e.key === 'ArrowDown') {
                          e.preventDefault()
                          if (
                            dayOfWeek < 6 &&
                            idx + 1 < activity.calendar.length
                          ) {
                            moveFocus(idx + 1)
                          }
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault()
                          if (dayOfWeek > 0 && week >= 0) {
                            moveFocus(idx - 1)
                          }
                        }
                      }}
                      className={`h-3 w-3 shrink-0 rounded-[3px] border ${heatLevel(day.count)}`}
                    />
                  ))}
                </div>
              )
            })}
          </div>
          {activeDay && (
            <p className="font-mono text-[11px] text-[#ffcb70]" role="status">
              Terpilih: {activeDay.date} · {activeDay.count} kontribusi
            </p>
          )}
        </div>
      ) : (
        <p className="font-mono text-xs text-[#c2c2d6]">
          Grafik kontribusi 12 bulan belum tersedia.
        </p>
      )}

      {activity.languages.length > 0 && (
        <div className="space-y-2">
          <p className="font-mono text-[11px] text-[#c2c2d6]">
            Distribusi bahasa (byte kode)
          </p>
          <div className="flex flex-wrap gap-2">
            {activity.languages.map((lang) => {
              const pct =
                totalBytes > 0 ? Math.round((lang.bytes / totalBytes) * 100) : 0
              return (
                <span
                  key={lang.name}
                  className="rounded-lg border border-[#ffcb70]/15 bg-[#13152a] px-2.5 py-1 font-mono text-xs text-[#fff8e9]"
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
          <p className="font-mono text-[11px] text-[#c2c2d6]">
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
                  className="inline-flex min-h-[44px] items-center text-[#ffcb70]"
                >
                  {repo.title}
                </a>
                <span className="text-[#c2c2d6]">{formatWib(repo.date)}</span>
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
      className="group relative flex w-full flex-col items-center justify-center rounded-[18px] border border-[#ffcb70]/15 bg-[#0c0d1c]/75 p-4 text-center transition hover:border-[#ffcb70]/50"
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
      <span className="mt-2 font-mono text-[11px] text-[#ffcb70]">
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
        <h2 className="text-xl font-bold text-[#fff8e9]">
          Pencapaian Pengunjung
        </h2>
        <span className="font-mono text-xs text-[#ffcb70]">
          {earned.length} / {badgeEntries.length} terbuka
        </span>
      </div>
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#ffcb70]/40 bg-[#1b1e38] px-3.5 py-2 font-mono text-xs text-[#ffcb70]"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[#c2c2d6] hover:text-[#fff8e9]"
            aria-label="Tutup pemberitahuan lencana"
          >
            ✕
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
        {badgeEntries.map(([id, title]) => {
          const unlocked = earned.includes(id)
          return (
            <div
              key={id}
              className="flex items-center justify-between gap-2 border-b border-[#fff8e9]/10 py-2.5"
            >
              <span
                className={`font-mono text-xs font-semibold ${
                  unlocked ? 'text-[#fff8e9]' : 'text-[#c2c2d6]/80'
                }`}
              >
                {title}
              </span>
              <span
                className={`font-mono text-[10px] ${
                  unlocked ? 'text-[#ffcb70]' : 'text-[#c2c2d6]/70'
                }`}
              >
                {unlocked ? 'Terbuka' : 'Terkunci'}
              </span>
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
          className="inline-flex items-center gap-2 rounded-xl border border-[#ffcb70]/20 bg-[#0c0d1c] px-3.5 py-2 font-mono text-xs text-[#fff8e9] hover:border-[#ffcb70]"
        >
          <span aria-hidden="true">&gt;_</span>
          <span>Buka terminal</span>
          <span
            aria-hidden="true"
            className="hidden rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-[#c2c2d6] sm:inline"
          >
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
          className="min-w-0 space-y-3 rounded-[18px] border border-[#ffcb70]/15 bg-[#0c0d1c] p-4 font-mono text-sm"
        >
          {history.length > 0 && (
            <div className="min-w-0 space-y-1 border-b border-[#ffcb70]/10 pb-2 text-xs text-[#c2c2d6] [overflow-wrap:anywhere]">
              {history.map((item, idx) => (
                <div key={idx} className="min-w-0">
                  <span className="text-[#ffcb70]">&gt; {item.cmd}</span>
                  <div className="pl-3 text-[#fff8e9]/85">{item.text}</div>
                </div>
              ))}
            </div>
          )}
          <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center">
            <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-[#ffcb70] sm:flex-row sm:items-center">
              <span className="shrink-0">Terminal</span>
              <input
                ref={inputRef}
                name="line"
                placeholder="help"
                autoComplete="off"
                className="w-full min-w-0 flex-1 rounded-lg border border-[#ffcb70]/20 bg-[#13152a] px-3 py-2 text-sm text-[#fff8e9]"
              />
            </label>
            <button
              type="submit"
              className="w-full shrink-0 rounded-lg bg-[#ffcb70] px-4 py-2 text-sm font-semibold text-[#0c0d1c] hover:bg-[#ffd98e] sm:w-auto"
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
  const quality = useQualityState()
  const requested = quality.requested ?? preferences.qualityRequested
  const effectiveLabel = qualityLabelId(quality.effective)

  return (
    <div className="space-y-2 rounded-xl border border-[#ffcb70]/15 bg-[#0c0d1c]/75 px-3.5 py-2.5 text-xs text-[#c2c2d6]">
      <div className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:justify-between lg:gap-2">
        <span>Kualitas grafis</span>
        <span className="min-h-[2rem] font-mono leading-snug text-[#ffcb70] lg:min-h-0">
          Efektif: {effectiveLabel}
          {quality.reason ? ` (${quality.reason})` : ''}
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
            aria-pressed={requested === val}
            onClick={() => {
              if (val === 'auto') {
                resetAutoRecovery()
              }
              interactions.setQuality(val)
            }}
            className={`rounded-lg border px-2 py-1 font-mono text-[11px] transition ${
              requested === val
                ? 'border-[#ffcb70] bg-[#ffcb70]/25 text-[#fff8e9]'
                : 'border-[#ffcb70]/15 bg-[#13152a] text-[#c2c2d6]'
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
  const [finePointer, setFinePointer] = useState(false)
  const quality = useQualityState()

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    setFinePointer(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  const enabled =
    finePointer && !quality.reducedMotion && quality.effective !== 'low'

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
      className="pointer-events-none fixed top-0 left-0 z-50 hidden h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ffcb70]/60 bg-[#ffcb70]/10 md:block"
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
    />
  )
}

export function SkillsPanel({
  projects,
}: {
  projects: DetailProps['project'][]
}) {
  const skills = useMemo(() => {
    const map = new Map<string, DetailProps['project'][]>()
    for (const project of projects) {
      for (const tech of project.technologies) {
        const list = map.get(tech) ?? []
        list.push(project)
        map.set(tech, list)
      }
    }
    return Array.from(map.entries())
  }, [projects])

  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)
  const selectedProjects =
    skills.find(([name]) => name === selectedSkill)?.[1] ?? []

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {skills.map(([tech]) => {
          const active = selectedSkill === tech
          return (
            <button
              key={tech}
              type="button"
              aria-expanded={active}
              onClick={() => {
                const next = active ? null : tech
                setSelectedSkill(next)
                if (next) {
                  interactions.track('skill:open', next)
                }
              }}
              className={`rounded-full border px-3 py-1 font-mono text-xs transition ${
                active
                  ? 'border-[#ffcb70] bg-[#ffcb70]/15 text-[#fff8e9]'
                  : 'border-[#fff8e9]/15 bg-[#0c0d1c] text-[#c2c2d6] hover:border-[#ffcb70]/50'
              }`}
            >
              {tech}
            </button>
          )
        })}
      </div>

      {selectedSkill && (
        <div
          className="rounded-xl border border-[#ffcb70]/30 bg-[#0c0d1c] p-3.5 text-xs"
          role="region"
          aria-label={`Proyek menggunakan ${selectedSkill}`}
        >
          <p className="mb-2 font-mono text-[#ffcb70]">
            Digunakan pada {selectedProjects.length} proyek:
          </p>
          <ul className="flex flex-wrap gap-2">
            {selectedProjects.map((project) => (
              <li key={project.id}>
                <a
                  href={projectPath(project)}
                  className="inline-flex items-center rounded-lg border border-[#fff8e9]/15 bg-[#13152a] px-2.5 py-1 text-[#fff8e9] no-underline hover:border-[#ffcb70]"
                >
                  {project.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
