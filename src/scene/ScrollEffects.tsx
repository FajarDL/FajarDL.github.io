import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { interactions } from '../lib/interactions'
import { useQualityState } from './quality'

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
  const [activeId, setActiveId] = useState('sys-00')
  const [introCue, setIntroCue] = useState(false)
  const quality = useQualityState()
  const isLow = quality.effective === 'low' || quality.reducedMotion

  useEffect(() => {
    if (isLow || !interactions.firstVisit) return
    setIntroCue(true)
    const timer = setTimeout(() => setIntroCue(false), 1500)
    return () => clearTimeout(timer)
  }, [isLow])

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main [data-module-id]'),
    )
    if (sections.length === 0) return

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.find((e) => e.isIntersecting)
              const id = (visible?.target as HTMLElement | undefined)?.dataset
                .moduleId
              if (id) setActiveId(id)
            },
            { rootMargin: '-25% 0px -55% 0px', threshold: 0.01 },
          )
        : null
    sections.forEach((el) => io?.observe(el))

    const onScroll = () => {
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / max))
      window.dispatchEvent(
        new CustomEvent('fajardl:scroll-progress', { detail: progress }),
      )
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      io?.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    if (isLow) return

    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      const sections = document.querySelectorAll<HTMLElement>(
        'main [data-module-id]',
      )
      sections.forEach((el) => {
        if (el.dataset.moduleId === 'sys-00') return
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

    return () => {
      ctx.revert()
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
      {introCue && (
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
        className="pointer-events-none fixed top-1/2 right-3 z-20 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#fff8e9]/10 bg-[#0c0d1c]/70 px-1.5 py-2.5 backdrop-blur-sm xl:flex"
      >
        {MODULES.map((m) => {
          const active = activeId === m.id
          return (
            <span
              key={m.id}
              title={m.label}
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
