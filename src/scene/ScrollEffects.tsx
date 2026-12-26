import { useEffect, useRef, useState } from 'react'
import { interactions } from '../lib/interactions'
import { getQualityState, useQualityState } from './quality'
import {
  isScrollMotionAllowed,
  shouldAnimateSectionEntrance,
} from './scrollMotion'

const MODULES = [
  { id: 'sys-00', label: 'Meja' },
  { id: 'sys-01', label: 'Tentang' },
  { id: 'sys-02', label: 'Keahlian' },
  { id: 'sys-03', label: 'Katalog' },
  { id: 'sys-04', label: 'Lencana' },
  { id: 'sys-05', label: 'Terminal' },
  { id: 'sys-06', label: 'Koneksi' },
]

export function ScrollEffects() {
  const [scanActive, setScanActive] = useState(false)
  const [activeIds, setActiveIds] = useState<string[]>(['sys-00'])
  const [introCue, setIntroCue] = useState(false)
  const introPlayedRef = useRef(false)
  const quality = useQualityState()
  const isLow = quality.effective === 'low' || quality.reducedMotion

  useEffect(() => {
    if (isLow) {
      setIntroCue(false)
      introPlayedRef.current = true
      return
    }
    if (introPlayedRef.current || !interactions.firstVisit) return
    introPlayedRef.current = true
    setIntroCue(true)
    const timer = setTimeout(() => setIntroCue(false), 1500)
    return () => clearTimeout(timer)
  }, [isLow])

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main [data-module-id]'),
    )
    if (sections.length === 0) return

    const updateProgress = () => {
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / max))
      window.dispatchEvent(
        new CustomEvent('fajardl:scroll-progress', { detail: progress }),
      )

      if (doc.scrollHeight - (window.scrollY + window.innerHeight) <= 4) {
        const lastId = sections[sections.length - 1]?.dataset.moduleId
        if (lastId) setActiveIds([lastId])
        return
      }

      const hashId = window.location.hash.replace(/^#/, '')
      if (hashId) {
        const target = sections.find((el) => el.id === hashId)
        if (target) {
          const rect = target.getBoundingClientRect()
          if (rect.top >= -40 && rect.top <= 200) {
            const id = target.dataset.moduleId
            if (id) {
              setActiveIds([id])
              return
            }
          }
        }
      }

      const threshold =
        window.innerHeight * (0.28 + Math.pow(progress, 2) * 0.64)
      let activeTop = -Infinity
      let grouped: string[] = []

      for (const el of sections) {
        const rect = el.getBoundingClientRect()
        const id = el.dataset.moduleId
        if (!id || rect.bottom <= 0 || rect.top > threshold) continue

        if (Math.abs(rect.top - activeTop) <= 8) {
          grouped.push(id)
        } else {
          activeTop = rect.top
          grouped = [id]
        }
      }

      if (grouped.length === 0) {
        const firstId = sections[0]?.dataset.moduleId
        grouped = firstId ? [firstId] : ['sys-00']
      }
      setActiveIds(grouped)
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateProgress)
        : null
    ro?.observe(document.body)

    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      ro?.disconnect()
    }
  }, [])

  useEffect(() => {
    const canRunMotion = () => {
      const reduced =
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      return isScrollMotionAllowed(getQualityState(), reduced)
    }

    if (isLow || !canRunMotion()) return

    let cancelled = false
    let started = false
    let ctx: { revert: () => void } | null = null

    const startMotion = async () => {
      if (cancelled || started || !canRunMotion()) return
      started = true
      window.removeEventListener('scroll', onScrollStart)
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ])
        if (cancelled || !canRunMotion()) return
        gsap.registerPlugin(ScrollTrigger)
        ctx = gsap.context(() => {
          const sections = document.querySelectorAll<HTMLElement>(
            'main [data-module-id]',
          )
          const vh = window.innerHeight
          sections.forEach((el) => {
            if (el.dataset.moduleId === 'sys-00') return
            const rect = el.getBoundingClientRect()
            if (!shouldAnimateSectionEntrance(rect.top, vh)) return
            gsap.fromTo(
              el,
              { y: 14 },
              {
                y: 0,
                duration: 0.45,
                ease: 'power2.out',
                clearProps: 'transform',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 90%',
                  once: true,
                },
              },
            )
          })
        })
      } catch {
        // Keep static content readable if dynamic animation chunk fails
      }
    }

    const onScrollStart = () => {
      void startMotion()
    }

    if (window.scrollY > 0) {
      void startMotion()
    } else {
      window.addEventListener('scroll', onScrollStart, { passive: true })
    }

    return () => {
      cancelled = true
      window.removeEventListener('scroll', onScrollStart)
      ctx?.revert()
      ctx = null
    }
  }, [isLow])

  useEffect(() => {
    if (isLow) {
      setScanActive(false)
      return
    }
    const onLinkClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href]')
      if (!anchor) return
      const href = anchor.getAttribute('href') ?? ''
      if (href.startsWith('/projects/') || href === '/') {
        setScanActive(true)
        setTimeout(() => setScanActive(false), 360)
      }
    }
    document.addEventListener('click', onLinkClick)
    return () => document.removeEventListener('click', onLinkClick)
  }, [isLow])

  return (
    <>
      {introCue && !isLow && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-40 h-0.5 animate-pulse bg-[#ffcb70]/70"
        />
      )}

      {scanActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-[#ffcb70] shadow-[0_0_12px_#ffcb70]"
        />
      )}

      <div
        aria-hidden="true"
        data-active-module={activeIds.join(',')}
        className="pointer-events-none fixed top-1/2 right-3 z-20 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#fff8e9]/10 bg-[#0c0d1c]/70 px-1.5 py-2.5 backdrop-blur-sm xl:flex"
      >
        {MODULES.map((m) => {
          const active = activeIds.includes(m.id)
          return (
            <span
              key={m.id}
              title={m.label}
              data-progress-id={m.id}
              data-active={active ? 'true' : 'false'}
              className={`block rounded-full transition-all ${
                active
                  ? 'h-4 w-1.5 bg-[#ffcb70]'
                  : 'h-1.5 w-1.5 bg-[#fff8e9]/25'
              }`}
            />
          )
        })}
      </div>
    </>
  )
}
