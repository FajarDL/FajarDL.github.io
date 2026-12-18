import { useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { interactions } from '../lib/interactions'

export function ScrollEffects() {
  const [scanActive, setScanActive] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const isLowOrReduced = () =>
      mq.matches || interactions.snapshot().quality === 'low'

    let triggers: ScrollTrigger[] = []

    const setupScroll = () => {
      triggers.forEach((t) => t.kill())
      triggers = []
      if (isLowOrReduced()) return

      gsap.registerPlugin(ScrollTrigger)
      const sections = document.querySelectorAll<HTMLElement>(
        'main [data-module-id]',
      )
      sections.forEach((el) => {
        if (el.dataset.moduleId === 'sys-00') return
        const tween = gsap.fromTo(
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
        if (tween.scrollTrigger) triggers.push(tween.scrollTrigger)
      })
    }

    setupScroll()
    const unsub = interactions.subscribe(setupScroll)
    const onMq = () => setupScroll()
    mq.addEventListener?.('change', onMq)

    const onLinkClick = (e: MouseEvent) => {
      if (isLowOrReduced()) return
      const anchor = (e.target as HTMLElement | null)?.closest('a[href]')
      if (!anchor) return
      const href = anchor.getAttribute('href') ?? ''
      if (href.startsWith('/projects/') || href === '/') {
        setScanActive(true)
        setTimeout(() => setScanActive(false), 360)
      }
    }
    document.addEventListener('click', onLinkClick)

    return () => {
      triggers.forEach((t) => t.kill())
      unsub()
      mq.removeEventListener?.('change', onMq)
      document.removeEventListener('click', onLinkClick)
    }
  }, [])

  if (!scanActive) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-[#ffcb70] shadow-[0_0_12px_#ffcb70]"
    />
  )
}
