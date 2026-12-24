import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  Activity,
  DetailProps,
  HomeProps,
  Project,
  TerminalProps,
} from '../contracts'
import { projectPath } from '../data/projects'
import { activitySummary } from '../lib/adapters'
import { useCatalog } from '../lib/catalog'
import { interactions } from '../lib/interactions'

function heatLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0
  if (count <= 2) return 1
  if (count <= 5) return 2
  if (count <= 9) return 3
  return 4
}

export function MinimalHeatmapB1B2({ activity }: { activity: Activity }) {
  const summary = activitySummary(activity)
  const days =
    activity.status === 'ready' || activity.status === 'stale'
      ? activity.calendar
      : []

  const weeks = useMemo(() => {
    const cols: { date: string; count: number; idx: number }[][] = []
    for (let i = 0; i < days.length; i += 7) {
      cols.push(
        days.slice(i, i + 7).map((d, offset) => ({
          ...d,
          idx: i + offset,
        })),
      )
    }
    return cols
  }, [days])

  const [activeIdx, setActiveIdx] = useState(0)
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([])

  const safeIdx = days.length > 0 ? Math.min(activeIdx, days.length - 1) : 0
  const activeDay = days[safeIdx]

  const moveFocus = (next: number) => {
    if (days.length === 0) return
    const clamped = Math.max(0, Math.min(days.length - 1, next))
    setActiveIdx(clamped)
    cellRefs.current[clamped]?.focus()
  }

  return (
    <section
      id="aktivitas"
      className="b1b2-activity"
      aria-labelledby="aktivitas-heading"
    >
      <h2 id="aktivitas-heading">Aktivitas</h2>
      <p className="b1b2-activity-meta">{summary}</p>
      {days.length > 0 && (
        <>
          <div className="b1b2-heatmap-wrap">
            <div
              className="b1b2-heatmap-grid"
              role="grid"
              aria-label="Kalender kontribusi GitHub 12 bulan"
            >
              {Array.from({ length: 7 }, (_, rowIdx) => (
                <div key={rowIdx} role="row" style={{ display: 'contents' }}>
                  {weeks.map((week) => {
                    const cell = week[rowIdx]
                    if (!cell) return null
                    const isCurrent = cell.idx === safeIdx
                    return (
                      <button
                        key={cell.date}
                        ref={(el) => {
                          cellRefs.current[cell.idx] = el
                        }}
                        type="button"
                        role="gridcell"
                        className="b1b2-heat-cell"
                        data-level={heatLevel(cell.count)}
                        tabIndex={isCurrent ? 0 : -1}
                        aria-label={`${cell.date}: ${cell.count} kontribusi`}
                        onFocus={() => setActiveIdx(cell.idx)}
                        onMouseEnter={() => setActiveIdx(cell.idx)}
                        onClick={() => setActiveIdx(cell.idx)}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowRight') {
                            e.preventDefault()
                            moveFocus(cell.idx + 7)
                          } else if (e.key === 'ArrowLeft') {
                            e.preventDefault()
                            moveFocus(cell.idx - 7)
                          } else if (e.key === 'ArrowDown') {
                            e.preventDefault()
                            moveFocus(cell.idx + 1)
                          } else if (e.key === 'ArrowUp') {
                            e.preventDefault()
                            moveFocus(cell.idx - 1)
                          }
                        }}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="b1b2-heatmap-footer">
            <span aria-live="polite">
              {activeDay
                ? `${activeDay.date}: ${activeDay.count} kontribusi`
                : ''}
            </span>
            <div className="b1b2-legend" aria-label="Legenda kontribusi">
              <span>0</span>
              <span
                className="b1b2-legend-swatch"
                style={{ background: '#161d20' }}
                title="0 kontribusi"
              />
              <span
                className="b1b2-legend-swatch"
                style={{ background: '#1f4d43' }}
                title="1–2 kontribusi"
              />
              <span
                className="b1b2-legend-swatch"
                style={{ background: '#358c78' }}
                title="3–5 kontribusi"
              />
              <span
                className="b1b2-legend-swatch"
                style={{ background: '#5bc6ab' }}
                title="6–9 kontribusi"
              />
              <span
                className="b1b2-legend-swatch"
                style={{ background: 'var(--mint)' }}
                title="10+ kontribusi"
              />
              <span>6+</span>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

type LogEntry = {
  id: number
  command?: string
  text: string
  href?: string
  action?: 'clear' | 'exit' | 'navigate' | 'link'
}

export function SecondaryTerminalB1B2({
  projects,
  open: controlledOpen,
  onOpenChange,
}: TerminalProps & {
  open?: boolean
  onOpenChange?: (next: boolean) => void
}) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = typeof controlledOpen === 'boolean'
  const open = isControlled ? controlledOpen : internalOpen

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next)
    onOpenChange?.(next)
  }

  const [input, setInput] = useState('')
  const [entries, setEntries] = useState<LogEntry[]>([
    {
      id: 0,
      text: 'Ketik "help" untuk daftar perintah lokal.',
    },
  ])
  const nextId = useRef(1)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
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

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    const reply = interactions.run(trimmed, projects)
    setInput('')

    if (reply.action === 'clear') {
      setEntries([])
      return
    }
    if (reply.action === 'exit') {
      setOpen(false)
      triggerRef.current?.focus()
      return
    }
    if (reply.action === 'navigate' && reply.href) {
      if (typeof window !== 'undefined') {
        window.location.assign(reply.href)
      }
      return
    }

    const id = nextId.current++
    setEntries((prev) => [
      ...prev,
      {
        id,
        command: trimmed,
        text: reply.text,
        href: reply.href,
        action: reply.action,
      },
    ])
  }

  return (
    <section
      id="terminal"
      className="b1b2-terminal-section"
      aria-label="Terminal sekunder"
    >
      <button
        ref={triggerRef}
        type="button"
        className="b1b2-nav-btn"
        aria-expanded={open}
        aria-controls="b1b2-terminal-panel"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Tutup terminal' : '>_ Buka terminal'}
      </button>

      {open && (
        <div
          id="b1b2-terminal-panel"
          className="b1b2-terminal-panel"
          role="region"
          aria-label="Terminal"
        >
          <div className="b1b2-terminal-header">
            <span>Terminal</span>
            <button
              type="button"
              className="b1b2-nav-btn"
              onClick={() => {
                setOpen(false)
                triggerRef.current?.focus()
              }}
            >
              Esc
            </button>
          </div>
          <div className="b1b2-terminal-log" role="log" aria-live="polite">
            {entries.map((entry) => (
              <div key={entry.id}>
                {entry.command && (
                  <div style={{ color: 'var(--mint)' }}>$ {entry.command}</div>
                )}
                <div>
                  {entry.action === 'link' && entry.href ? (
                    <a
                      href={entry.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {entry.text} ↗
                    </a>
                  ) : (
                    entry.text
                  )}
                </div>
              </div>
            ))}
          </div>
          <form className="b1b2-terminal-form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="b1b2-terminal-input"
              aria-label="Perintah terminal"
              placeholder="Ketik perintah (mis. help, projects)…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="b1b2-terminal-submit">
              Jalankan
            </button>
          </form>
        </div>
      )}
    </section>
  )
}

export function PortfolioHomeB1B2({
  name,
  catalog,
  activity,
  visits,
}: HomeProps) {
  const { catalog: state, found, update, reset } = useCatalog(catalog)
  const [imageFailed, setImageFailed] = useState(false)
  const [terminalOpen, setTerminalOpen] = useState(false)

  const categories = useMemo(
    () => [...new Set(catalog.projects.flatMap((p) => p.categories))],
    [catalog.projects],
  )
  const technologies = useMemo(
    () => [...new Set(catalog.projects.flatMap((p) => p.technologies))],
    [catalog.projects],
  )

  const hasFilters =
    state.query.trim().length > 0 ||
    state.activeCategories.length > 0 ||
    state.activeTechnologies.length > 0

  const toggleItem = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

  const featured = found.find((p) => p.featured) ?? found[0] ?? null
  const others = featured ? found.filter((p) => p.id !== featured.id) : []

  const words = name.trim().split(/\s+/)
  const lastName = words.length > 1 ? words.pop() : ''
  const firstNames = words.join(' ')

  return (
    <div className="b1b2-root">
      <main className="b1b2-main">
        <nav className="b1b2-nav" aria-label="Navigasi">
          <a href="#keahlian">Keahlian</a>
          <a href="#katalog-proyek">Proyek</a>
          <a href="#kontak">Kontak ↗</a>
          <button
            type="button"
            className="b1b2-nav-btn"
            aria-expanded={terminalOpen}
            aria-controls="b1b2-terminal-panel"
            onClick={() => {
              setTerminalOpen((v) => !v)
              document
                .getElementById('terminal')
                ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
            }}
          >
            &gt;_
          </button>
        </nav>

        <header className="b1b2-header">
          <h1>
            {firstNames}
            {lastName ? (
              <>
                <br />
                {lastName}
              </>
            ) : null}
            <span>.</span>
          </h1>
          <p className="b1b2-role">Software Developer</p>
          <p className="b1b2-intro">
            Saya suka membuat alat untuk masalah yang saya temui sendiri, dari
            membagi giliran penanggung jawab mata kuliah sampai memantau biaya
            AI.
          </p>
          <p className="b1b2-learn">
            Saat ini saya sedang mendalami keamanan siber.
          </p>
          <div className="b1b2-social" id="kontak">
            <a
              href="https://github.com/FajarDL"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.66-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.6-1.22-1.6-1-.68.07-.67.07-.67 1.1.08 1.69 1.13 1.69 1.13.98 1.68 2.58 1.19 3.21.91.1-.71.39-1.2.7-1.48-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.39.11-2.9 0 0 .92-.3 3.03 1.12a10.5 10.5 0 0 1 5.5 0c2.1-1.42 3.02-1.12 3.02-1.12.61 1.51.23 2.62.12 2.9.7.77 1.13 1.75 1.13 2.95 0 4.23-2.58 5.16-5.03 5.43.4.35.75 1.01.75 2.04v3.03c0 .3.2.64.76.53A11 11 0 0 0 12 1Z" />
              </svg>
              GitHub ↗
            </a>
            <a
              href="https://www.linkedin.com/in/fajar-daya-lutfiana-524550330/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="1" y="1" width="22" height="22" rx="3" />
                <text
                  x="4"
                  y="18"
                  fill="#0b1011"
                  fontSize="17"
                  fontFamily="Arial"
                  fontWeight="bold"
                >
                  in
                </text>
              </svg>
              LinkedIn ↗
            </a>
          </div>
          <figure className="b1b2-figure">
            {imageFailed ? (
              <div
                className="b1b2-figure-fallback"
                role="img"
                aria-label="Ilustrasi meja kerja Fajar"
              >
                Ilustrasi meja kerja Fajar Daya Lutfiana
              </div>
            ) : (
              <img
                src="/visual/profil.png"
                alt="Ilustrasi meja kerja Fajar Daya Lutfiana"
                onError={() => setImageFailed(true)}
              />
            )}
          </figure>
        </header>

        <div className="b1b2-content">
          <section id="keahlian" aria-labelledby="keahlian-heading">
            <h2 id="keahlian-heading">Keahlian</h2>
            <div className="b1b2-skill">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 1Q18 14 31 16Q18 18 16 31Q14 18 1 16Q14 14 16 1Z" />
              </svg>
              <h3>AI &amp; Otomasi</h3>
              <small>Python · Gemini</small>
              <p>Menghubungkan bot Discord dengan Gemini.</p>
            </div>
            <div className="b1b2-skill">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M1 9L16 2L31 9L16 16Z M2 15L16 22L30 15M2 22L16 29L30 22" />
              </svg>
              <h3>Backend</h3>
              <small>Laravel · PHP</small>
              <p>Membangun API untuk mengelola agen AI.</p>
            </div>
            <div className="b1b2-skill">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <rect x="2" y="4" width="28" height="24" rx="3" />
                <path d="M2 11H30M6 8h2m2 0h2m2 0h2" />
              </svg>
              <h3>Frontend</h3>
              <small>React · TypeScript</small>
              <p>Merancang antarmuka web yang responsif.</p>
            </div>
          </section>

          <section id="katalog-proyek" aria-labelledby="proyek-heading">
            <h2 id="proyek-heading">Proyek pilihan</h2>

            {catalog.projects.length > 0 && (
              <div className="b1b2-filter-bar" aria-label="Filter proyek">
                <div className="b1b2-search-row">
                  <input
                    type="search"
                    className="b1b2-search-input"
                    aria-label="Cari proyek"
                    placeholder="Cari proyek…"
                    value={state.query}
                    onChange={(e) => update({ query: e.target.value })}
                  />
                  {hasFilters && found.length > 0 && (
                    <button
                      type="button"
                      className="b1b2-reset-btn"
                      onClick={reset}
                    >
                      Hapus filter
                    </button>
                  )}
                </div>

                <div className="b1b2-chips">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className="b1b2-chip"
                      aria-pressed={state.activeCategories.includes(cat)}
                      onClick={() =>
                        update({
                          activeCategories: toggleItem(
                            state.activeCategories,
                            cat,
                          ),
                        })
                      }
                    >
                      {cat}
                    </button>
                  ))}
                  {technologies.map((tech) => (
                    <button
                      key={tech}
                      type="button"
                      className="b1b2-chip"
                      aria-pressed={state.activeTechnologies.includes(tech)}
                      onClick={() =>
                        update({
                          activeTechnologies: toggleItem(
                            state.activeTechnologies,
                            tech,
                          ),
                        })
                      }
                    >
                      {tech}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {featured ? (
              <article id={featured.slug} className="b1b2-featured">
                <div className="b1b2-featured-body">
                  <h3>
                    <a href={projectPath(featured)}>{featured.title}</a>
                  </h3>
                  {featured.featured && (
                    <div className="b1b2-featured-q">
                      Berapa biaya tiap agen AI?
                    </div>
                  )}
                  <p>{featured.summary}</p>
                  <div className="b1b2-project-links">
                    <a href={projectPath(featured)}>Lihat studi kasus</a>
                    <a
                      href={featured.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Lihat repositori ↗
                    </a>
                  </div>
                </div>
                {featured.featured && (
                  <svg
                    viewBox="0 0 230 118"
                    fill="none"
                    stroke="#86f5d2"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <path d="M8 12C95 12 80 59 155 59H8M8 106C95 106 80 59 155 59M155 31v56a33 11 0 0 0 66 0V31M155 50a33 11 0 0 0 66 0M155 69a33 11 0 0 0 66 0" />
                    <ellipse cx="188" cy="31" rx="33" ry="11" />
                    <g fill="#86f5d2">
                      <circle cx="8" cy="12" r="5" />
                      <circle cx="8" cy="59" r="5" />
                      <circle cx="8" cy="106" r="5" />
                    </g>
                  </svg>
                )}
              </article>
            ) : (
              <div className="b1b2-empty">
                <p>
                  {catalog.projects.length === 0
                    ? 'Belum ada proyek yang ditampilkan.'
                    : 'Tidak ada proyek yang cocok dengan filter.'}
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    className="b1b2-reset-btn"
                    onClick={reset}
                  >
                    Hapus filter
                  </button>
                )}
              </div>
            )}

            {others.map((project) => (
              <details
                key={project.id}
                id={project.slug}
                className="b1b2-details"
              >
                <summary>{project.title}</summary>
                <div className="b1b2-details-body">
                  <h3 className="b1b2-details-title">
                    <a href={projectPath(project)}>{project.title}</a>
                  </h3>
                  <p>{project.summary}</p>
                  <div className="b1b2-project-links">
                    <a href={projectPath(project)}>Lihat studi kasus</a>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Lihat repositori ↗
                    </a>
                  </div>
                </div>
              </details>
            ))}
          </section>

          <MinimalHeatmapB1B2 activity={activity} />

          <SecondaryTerminalB1B2
            projects={catalog.projects}
            open={terminalOpen}
            onOpenChange={setTerminalOpen}
          />

          {visits && (
            <p className="b1b2-visits">
              Kunjungan tercatat: {visits.visits} ({visits.periodStart} s/d{' '}
              {visits.periodEndExclusive})
            </p>
          )}
        </div>
      </main>
    </div>
  )
}

export function CaseStudyDetailB2({
  project,
  projects = [],
}: DetailProps & { projects?: Project[] }) {
  const idx = projects.findIndex((p) => p.slug === project.slug)
  const nextProject =
    idx >= 0 && projects.length > 1
      ? projects[(idx + 1) % projects.length]
      : null

  return (
    <div className="b1b2-root">
      <main className="b1b2-detail-wrap">
        <a href="/#katalog-proyek" className="b1b2-back-link">
          ← Kembali ke katalog proyek
        </a>

        <header className="b1b2-detail-header">
          <h1>{project.title}</h1>
          <p className="b1b2-detail-summary">{project.summary}</p>
          <div className="b1b2-detail-tags" aria-label="Teknologi">
            {project.technologies.join(' · ')}
          </div>
          <div className="b1b2-project-links">
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
              Lihat repositori ↗
            </a>
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buka demo ↗
              </a>
            )}
          </div>
        </header>

        {project.problem && (
          <section className="b1b2-detail-section">
            <h2>Masalah</h2>
            <p>{project.problem}</p>
          </section>
        )}

        {project.solution && (
          <section className="b1b2-detail-section">
            <h2>Solusi</h2>
            <p>{project.solution}</p>
          </section>
        )}

        {project.role && (
          <section className="b1b2-detail-section">
            <h2>Peran</h2>
            <p>{project.role}</p>
          </section>
        )}

        {project.challenges && (
          <section className="b1b2-detail-section">
            <h2>Tantangan</h2>
            <p>{project.challenges}</p>
          </section>
        )}

        {project.lessons && (
          <section className="b1b2-detail-section">
            <h2>Pembelajaran</h2>
            <p>{project.lessons}</p>
          </section>
        )}

        <footer className="b1b2-detail-footer">
          <a href="/#katalog-proyek">← Semua proyek</a>
          {nextProject && nextProject.slug !== project.slug && (
            <a href={projectPath(nextProject)}>
              Berikutnya: {nextProject.title} →
            </a>
          )}
        </footer>
      </main>
    </div>
  )
}
