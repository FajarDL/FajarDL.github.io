import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Project } from '../contracts'
import { projectPath } from '../data/projects'

interface DeskItem {
  slug: string
  shortLabel: string
  objectName: string
  x: number
  y: number
  h: number
}

const DESK_ITEMS: DeskItem[] = [
  {
    slug: 'bacabaca',
    shortLabel: 'BacaBaca',
    objectName: 'Buku',
    x: 13,
    y: 60,
    h: 27,
  },
  {
    slug: 'timai-api',
    shortLabel: 'TimAI API',
    objectName: 'Monitor',
    x: 41,
    y: 40,
    h: 42,
  },
  {
    slug: 'si-rotasi',
    shortLabel: 'SI-ROTASI',
    objectName: 'Kalender',
    x: 61,
    y: 64,
    h: 22,
  },
  {
    slug: 'discord-bot',
    shortLabel: 'Bot Discord',
    objectName: 'Headphone',
    x: 84,
    y: 47,
    h: 36,
  },
]

export function MejaFajar({ projects }: { projects: Project[] }) {
  const availableItems = useMemo(
    () =>
      DESK_ITEMS.flatMap((item) => {
        const project = projects.find((p) => p.slug === item.slug)
        return project ? [{ ...item, project }] : []
      }),
    [projects],
  )

  const [activeSlug, setActiveSlug] = useState(() => {
    const timai = availableItems.find((d) => d.slug === 'timai-api')
    return timai?.slug ?? availableItems[0]?.slug ?? ''
  })
  const [imgError, setImgError] = useState(false)

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  const activeIdx = Math.max(
    0,
    availableItems.findIndex((d) => d.slug === activeSlug),
  )
  const activeEntry = availableItems[activeIdx]

  useEffect(() => {
    const img = imgRef.current
    if (img && img.complete && img.naturalWidth === 0) {
      setImgError(true)
    }
  }, [])

  const centerActiveItem = useCallback(
    (behavior: ScrollBehavior) => {
      const container = scrollRef.current
      if (!container || imgError || !activeEntry) return
      const targetX = (activeEntry.x / 100) * container.scrollWidth
      const maxScroll = Math.max(
        0,
        container.scrollWidth - container.clientWidth,
      )
      const nextLeft = Math.max(
        0,
        Math.min(maxScroll, targetX - container.clientWidth / 2),
      )
      container.scrollTo({ left: nextLeft, behavior })
    },
    [activeEntry, imgError],
  )

  useEffect(() => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    centerActiveItem(reduced ? 'auto' : 'smooth')
  }, [centerActiveItem])

  useEffect(() => {
    const container = scrollRef.current
    if (!container || imgError || typeof ResizeObserver === 'undefined') return
    let prevWidth = container.clientWidth
    const observer = new ResizeObserver(() => {
      const nextWidth = container.clientWidth
      if (nextWidth !== prevWidth) {
        prevWidth = nextWidth
        centerActiveItem('auto')
      }
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [centerActiveItem, imgError])

  if (!activeEntry) {
    return null
  }

  const selectByIndex = (idx: number, focusButton = false) => {
    const wrapped = (idx + availableItems.length) % availableItems.length
    setActiveSlug(availableItems[wrapped].slug)
    if (focusButton) {
      itemRefs.current[wrapped]?.focus()
    }
  }

  const handleItemKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      selectByIndex(idx + 1, true)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      selectByIndex(idx - 1, true)
    }
  }

  return (
    <div className="space-y-3">
      <article className="flex flex-col justify-between gap-3 rounded-[18px] border border-[#ffcb70]/35 bg-[#13152a] p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0 space-y-1">
          <p className="font-mono text-xs text-[#ffcb70]" role="status">
            {activeEntry.objectName} · {activeEntry.project.title}
          </p>
          <p className="max-w-2xl text-sm text-[#c2c2d6]">
            {activeEntry.project.summary}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href={projectPath(activeEntry.project)}
            className="inline-flex items-center rounded-xl bg-[#ffcb70] px-4 py-2 text-sm font-bold text-[#0c0d1c] no-underline hover:bg-[#ffd98e]"
          >
            Baca studi kasus <span aria-hidden="true">→</span>
          </a>
          <a
            href={activeEntry.project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-xl border border-[#fff8e9]/20 px-3.5 py-2 text-sm text-[#fff8e9] no-underline hover:border-[#ffcb70]"
          >
            GitHub
          </a>
        </div>
      </article>

      <div className="rounded-[20px] border border-[#fff8e9]/15 bg-[#13152a] p-2 sm:p-3">
        {!imgError ? (
          <div
            ref={scrollRef}
            className="relative w-full overflow-x-auto rounded-[14px]"
          >
            <div className="relative aspect-[1983/793] min-w-[560px] w-full sm:min-w-0">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/visual/meja-fajar-560.avif 560w, /visual/meja-fajar-1120.avif 1120w, /visual/meja-fajar-1983.avif 1983w"
                  sizes="(max-width: 639px) 560px, (max-width: 1152px) 92vw, 1104px"
                />
                <source
                  type="image/webp"
                  srcSet="/visual/meja-fajar-560.webp 560w, /visual/meja-fajar-1120.webp 1120w, /visual/meja-fajar-1983.webp 1983w"
                  sizes="(max-width: 639px) 560px, (max-width: 1152px) 92vw, 1104px"
                />
                <img
                  ref={imgRef}
                  src="/visual/meja-fajar.png"
                  alt="Meja kerja Fajar saat senja dengan buku, monitor, kalender, dan headphone"
                  width={1983}
                  height={793}
                  decoding="async"
                  fetchPriority="high"
                  onError={() => setImgError(true)}
                  className="block h-full w-full object-cover"
                />
              </picture>
              <div role="group" aria-label="Benda interaktif di meja">
                {availableItems.map((item, idx) => {
                  const selected = item.slug === activeEntry.slug
                  const accessibleName =
                    item.shortLabel === item.project.title
                      ? `${item.objectName}: ${item.project.title}`
                      : `${item.objectName}: ${item.shortLabel} (${item.project.title})`
                  return (
                    <button
                      key={item.slug}
                      ref={(el) => {
                        itemRefs.current[idx] = el
                      }}
                      type="button"
                      tabIndex={selected ? 0 : -1}
                      aria-pressed={selected}
                      aria-label={accessibleName}
                      onClick={() => setActiveSlug(item.slug)}
                      onKeyDown={(e) => handleItemKeyDown(e, idx)}
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        width: '17%',
                        height: `${item.h}%`,
                        transform: 'translate(-50%, 0)',
                      }}
                      className={`absolute flex items-end justify-center rounded-xl border-2 p-1.5 transition ${
                        selected
                          ? 'border-[#ffcb70] bg-[#ffcb70]/15 shadow-[0_0_0_2px_rgba(12,13,28,0.75)]'
                          : 'border-transparent hover:border-[#fff8e9]/50 hover:bg-[#fff8e9]/10'
                      }`}
                    >
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] leading-tight whitespace-nowrap ${
                          selected
                            ? 'bg-[#0c0d1c]/90 text-[#ffcb70]'
                            : 'bg-[#0c0d1c]/75 text-[#fff8e9]'
                        }`}
                      >
                        {item.shortLabel}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 p-4">
            <p className="text-sm text-[#c2c2d6]" role="status">
              Ilustrasi meja tidak dapat dimuat. Pilih karya melalui tombol di
              bawah ini:
            </p>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Pilih karya"
            >
              {availableItems.map((item, idx) => {
                const selected = item.slug === activeEntry.slug
                return (
                  <button
                    key={item.slug}
                    ref={(el) => {
                      itemRefs.current[idx] = el
                    }}
                    type="button"
                    tabIndex={selected ? 0 : -1}
                    aria-pressed={selected}
                    onClick={() => setActiveSlug(item.slug)}
                    onKeyDown={(e) => handleItemKeyDown(e, idx)}
                    className={`rounded-xl border px-3 py-1.5 font-mono text-xs ${
                      selected
                        ? 'border-[#ffcb70] bg-[#ffcb70]/15 text-[#fff8e9]'
                        : 'border-[#fff8e9]/15 bg-[#0c0d1c] text-[#c2c2d6]'
                    }`}
                  >
                    {item.objectName} · {item.project.title}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="font-mono text-[11px] text-[#c2c2d6]">
            {imgError
              ? 'Gunakan panah kiri/kanan pada tombol pilihan'
              : 'Geser meja atau gunakan panah kiri/kanan pada benda terpilih'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => selectByIndex(activeIdx - 1)}
              className="rounded-lg border border-[#fff8e9]/15 bg-[#0c0d1c] px-2.5 py-1 font-mono text-xs text-[#fff8e9] hover:border-[#ffcb70]"
            >
              ← Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => selectByIndex(activeIdx + 1)}
              className="rounded-lg border border-[#fff8e9]/15 bg-[#0c0d1c] px-2.5 py-1 font-mono text-xs text-[#fff8e9] hover:border-[#ffcb70]"
            >
              Berikutnya →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
