import { useState } from 'react'
import type { Project } from '../contracts'

interface DeskItem {
  slug: string
  label: string
  x: number
  y: number
  h: number
}

const DESK_ITEMS: DeskItem[] = [
  { slug: 'timai-api', label: 'Monitor · TimAI API', x: 41, y: 40, h: 42 },
  { slug: 'bacabaca', label: 'Buku · BacaBaca', x: 13, y: 60, h: 27 },
  { slug: 'si-rotasi', label: 'Kalender · SI-ROTASI', x: 61, y: 64, h: 22 },
  {
    slug: 'discord-bot',
    label: 'Headphone · Bot Discord',
    x: 84,
    y: 47,
    h: 36,
  },
]

export function MejaFajar({ projects }: { projects: Project[] }) {
  const [activeSlug, setActiveSlug] = useState('timai-api')
  const [imgError, setImgError] = useState(false)

  const activeIdx = Math.max(
    0,
    DESK_ITEMS.findIndex((d) => d.slug === activeSlug),
  )
  const activeItem = DESK_ITEMS[activeIdx] ?? DESK_ITEMS[0]
  const activeProject =
    projects.find((p) => p.slug === activeItem.slug) ?? projects[0]

  const step = (delta: number) => {
    const next = (activeIdx + delta + DESK_ITEMS.length) % DESK_ITEMS.length
    setActiveSlug(DESK_ITEMS[next].slug)
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[20px] border border-[#fff8e9]/15 bg-[#13152a]">
        {!imgError ? (
          <div className="relative aspect-[1983/793] w-full min-w-[640px] sm:min-w-0">
            <img
              src="/visual/meja-fajar.png"
              alt="Meja kerja Fajar saat senja dengan buku, monitor, kalender, dan headphone"
              width={1983}
              height={793}
              onError={() => setImgError(true)}
              className="block h-full w-full object-cover"
            />
            {DESK_ITEMS.map((item) => {
              const selected = item.slug === activeItem.slug
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setActiveSlug(item.slug)}
                  aria-pressed={selected}
                  aria-label={item.label}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    width: '17%',
                    height: `${item.h}%`,
                    transform: 'translate(-50%, 0)',
                  }}
                  className={`absolute rounded-xl border-2 transition ${
                    selected
                      ? 'border-[#ffcb70] bg-[#ffcb70]/15 shadow-[0_0_0_2px_rgba(12,13,28,0.75)]'
                      : 'border-transparent hover:border-[#fff8e9]/50 hover:bg-[#fff8e9]/5'
                  }`}
                >
                  <span className="sr-only">{item.label}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="p-6 text-sm text-[#c2c2d6]">
            Ilustrasi meja tidak dapat dimuat. Pilih karya melalui tombol di
            bawah ini.
          </div>
        )}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2"
        role="group"
        aria-label="Pilih benda di meja"
      >
        <div className="flex flex-wrap gap-2">
          {DESK_ITEMS.map((item) => {
            const selected = item.slug === activeItem.slug
            return (
              <button
                key={item.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveSlug(item.slug)}
                className={`rounded-xl border px-3 py-1.5 font-mono text-xs transition ${
                  selected
                    ? 'border-[#ffcb70] bg-[#ffcb70]/15 text-[#fff8e9]'
                    : 'border-[#fff8e9]/15 bg-[#13152a] text-[#c2c2d6] hover:border-[#fff8e9]/40'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            className="rounded-xl border border-[#fff8e9]/15 bg-[#13152a] px-3 py-1.5 font-mono text-xs text-[#fff8e9] hover:border-[#ffcb70]"
          >
            ← Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            className="rounded-xl border border-[#fff8e9]/15 bg-[#13152a] px-3 py-1.5 font-mono text-xs text-[#fff8e9] hover:border-[#ffcb70]"
          >
            Berikutnya →
          </button>
        </div>
      </div>

      {activeProject && (
        <article className="flex flex-col justify-between gap-4 rounded-[18px] border border-[#ffcb70]/35 bg-[#13152a] p-5 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <p className="font-mono text-xs text-[#ffcb70]">
              Pilihan Aktif · {activeItem.label}
            </p>
            <h2 className="text-xl font-bold text-[#fff8e9]">
              {activeProject.title}
            </h2>
            <p className="max-w-2xl text-sm text-[#c2c2d6]">
              {activeProject.summary}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a
              href={`/projects/${activeProject.slug}/`}
              className="inline-flex items-center rounded-xl bg-[#ffcb70] px-4 py-2 text-sm font-bold text-[#0c0d1c] no-underline hover:bg-[#ffd98e]"
            >
              Baca Studi Kasus →
            </a>
            <a
              href={activeProject.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-xl border border-[#fff8e9]/20 px-4 py-2 text-sm text-[#fff8e9] no-underline hover:border-[#ffcb70]"
            >
              GitHub
            </a>
          </div>
        </article>
      )}
    </div>
  )
}
