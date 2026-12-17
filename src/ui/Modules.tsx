import { projectPath } from '../data/projects'
import { useState } from 'react'
import type {
  Activity,
  Catalog,
  DetailProps,
  Preferences,
  TerminalProps,
} from '../contracts'
import { activitySummary, command, results } from '../lib/adapters'

export function ProjectDetail({ project }: DetailProps) {
  return (
    <article
      id={project.slug}
      className="relative flex flex-col justify-between gap-4 rounded-[18px] border border-[#b9a3ff]/15 bg-[#211e35]/70 p-5 transition hover:border-[#8b5cf6]/50"
    >
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-bold text-[#f5f5fa]">
            <a
              href={projectPath(project)}
              className="after:absolute after:inset-0 after:rounded-[18px] focus-visible:after:ring-2 hover:underline"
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
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="relative inline-flex items-center rounded-xl border border-[#8b5cf6]/40 bg-[#151522] px-3.5 py-1.5 font-medium text-[#b9a3ff] no-underline hover:bg-[#8b5cf6]/15"
        >
          Kode sumber
        </a>
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="relative inline-flex items-center rounded-xl border border-[#22d3ee]/35 bg-[#151522] px-3.5 py-1.5 font-medium text-[#22d3ee] no-underline hover:bg-[#22d3ee]/10"
          >
            Demo
          </a>
        )}
      </div>
    </article>
  )
}

export function ProjectCatalog({ catalog }: { catalog: Catalog }) {
  const [query, setQuery] = useState(catalog.query)
  const found = results({ ...catalog, query })
  return (
    <section className="space-y-4">
      <div className="relative flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-2xl font-bold text-[#f5f5fa]">Proyek</h2>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#a6a4bc] sm:flex-row sm:items-center">
          <span>Cari proyek</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            placeholder="Cari judul atau teknologi..."
            className="w-full rounded-xl border border-[#b9a3ff]/20 bg-[#0d0d16] px-3 py-2 text-sm text-[#f5f5fa] placeholder-[#a6a4bc]/60 sm:w-64"
          />
        </label>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {found.map((project) => (
          <ProjectDetail key={project.id} project={project} />
        ))}
      </div>
      {!found.length && (
        <p
          role="status"
          className="rounded-xl border border-[#b9a3ff]/15 bg-[#0d0d16]/70 px-4 py-3 text-sm text-[#a6a4bc]"
        >
          Tidak ada proyek yang cocok.
        </p>
      )}
    </section>
  )
}

export function ActivityPanel({ activity }: { activity: Activity }) {
  return (
    <div className="rounded-xl border border-[#b9a3ff]/15 bg-[#0d0d16]/75 px-4 py-3 font-mono text-xs text-[#a6a4bc]">
      {activitySummary(activity)}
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
