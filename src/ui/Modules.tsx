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
    <article id={project.slug}>
      <h3 className="text-xl font-bold">{project.title}</h3>
      <p>{project.summary}</p>
      <a href={project.repoUrl}>Kode sumber</a>
      {project.demoUrl && <a href={project.demoUrl}>Demo</a>}
    </article>
  )
}

export function ProjectCatalog({ catalog }: { catalog: Catalog }) {
  const [query, setQuery] = useState(catalog.query)
  const found = results({ ...catalog, query })
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">Proyek</h2>
      <label>
        Cari proyek{' '}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
      </label>
      {found.map((project) => (
        <ProjectDetail key={project.id} project={project} />
      ))}
      {!found.length && <p role="status">Tidak ada proyek yang cocok.</p>}
    </section>
  )
}

export function ActivityPanel({ activity }: { activity: Activity }) {
  return <p>{activitySummary(activity)}</p>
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
    >
      <label>
        Terminal <input name="line" placeholder="help" autoComplete="off" />
      </label>
      <button type="submit">Jalankan</button>
      <output className="block">{reply}</output>
    </form>
  )
}

export function GraphicsControl({ preferences }: { preferences: Preferences }) {
  return (
    <label>
      Kualitas grafis{' '}
      <select disabled defaultValue={preferences.qualityRequested}>
        <option value="auto">Otomatis</option>
        <option value="high">Tinggi</option>
        <option value="medium">Sedang</option>
        <option value="low">Rendah</option>
      </select>{' '}
      (pratinjau statis)
    </label>
  )
}
