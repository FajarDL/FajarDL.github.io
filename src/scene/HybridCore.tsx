import { useEffect, useRef, useState } from 'react'
import { interactions } from '../lib/interactions'
import {
  canAttemptAutoRecovery,
  getRecoveryFailures,
  markAutoStable,
  qualityLabelId,
  recordAutoDrop,
  recordAutoRecover,
  reportMeasuredQuality,
  reportWebglState,
  useQualityState,
} from './quality'

function StaticCoreSvg({ pulsed }: { pulsed: boolean }) {
  return (
    <svg
      className={`h-36 w-36 max-w-full transition-transform duration-300 ${
        pulsed ? 'scale-105' : ''
      }`}
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="100"
        cy="100"
        r="78"
        stroke="rgba(255,203,112,0.28)"
        strokeDasharray="4 6"
      />
      <polygon
        points="100,26 164,63 164,137 100,174 36,137 36,63"
        stroke="#FFCB70"
        strokeWidth="1.6"
        fill="rgba(255,203,112,0.08)"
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
        fill="#FFCB70"
        fillOpacity="0.28"
        stroke="#FFF8E9"
        strokeWidth="1.2"
      />
    </svg>
  )
}

export function HybridCore() {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const hostRef = useRef<HTMLDivElement | null>(null)
  const [pulseCount, setPulseCount] = useState(0)
  const [hydrated, setHydrated] = useState(false)
  const [readyForAuto3D, setReadyForAuto3D] = useState(false)
  const [canvasReady, setCanvasReady] = useState(false)
  const pulseImpulseRef = useRef(0)
  const scrollProgressRef = useRef(0)
  const quality = useQualityState()

  useEffect(() => {
    setHydrated(true)
    const onScrollProgress = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail
      if (typeof detail === 'number') {
        scrollProgressRef.current = detail
      }
    }
    window.addEventListener('fajardl:scroll-progress', onScrollProgress)
    return () =>
      window.removeEventListener('fajardl:scroll-progress', onScrollProgress)
  }, [])

  useEffect(() => {
    if (!hydrated || readyForAuto3D) return
    if (quality.requested !== 'auto') {
      setReadyForAuto3D(true)
      return
    }
    const stage = stageRef.current
    if (!stage) return

    let cancelled = false
    let contentReady = false
    let coreVisible = typeof IntersectionObserver === 'undefined'
    let idleId = 0
    let timerId = 0
    let listenersAttached = false

    const idleWin = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number
      cancelIdleCallback?: (id: number) => void
    }

    const activate = () => {
      if (!cancelled) setReadyForAuto3D(true)
    }

    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'scroll',
      'touchstart',
    ]

    const trySchedule = () => {
      if (cancelled || !contentReady || !coreVisible || listenersAttached) {
        return
      }
      listenersAttached = true
      events.forEach((evt) =>
        window.addEventListener(evt, activate, { once: true, passive: true }),
      )
      if (typeof idleWin.requestIdleCallback === 'function') {
        idleId = idleWin.requestIdleCallback(activate, { timeout: 600 })
      } else {
        timerId = window.setTimeout(activate, 150)
      }
    }

    const checkContentReady = () => {
      const deskImg = document.querySelector<HTMLImageElement>(
        'astro-island[component-export="MejaFajar"] img',
      )
      const docReady = document.readyState === 'complete'
      const imgSettled = !deskImg || deskImg.complete
      if (docReady && imgSettled) {
        contentReady = true
        trySchedule()
      }
      return { deskImg, docReady, imgSettled }
    }

    const { deskImg, docReady, imgSettled } = checkContentReady()
    const onLoadOrError = () => {
      checkContentReady()
    }
    if (!docReady) {
      window.addEventListener('load', onLoadOrError, { once: true })
    }
    if (deskImg && !imgSettled) {
      deskImg.addEventListener('load', onLoadOrError, { once: true })
      deskImg.addEventListener('error', onLoadOrError, { once: true })
    }

    let io: IntersectionObserver | null = null
    if (!coreVisible) {
      io = new IntersectionObserver(
        (entries) => {
          const last = entries[entries.length - 1]
          if (last?.isIntersecting) {
            coreVisible = true
            io?.disconnect()
            io = null
            trySchedule()
          }
        },
        { threshold: 0.05 },
      )
      io.observe(stage)
    }

    return () => {
      cancelled = true
      window.removeEventListener('load', onLoadOrError)
      if (deskImg) {
        deskImg.removeEventListener('load', onLoadOrError)
        deskImg.removeEventListener('error', onLoadOrError)
      }
      io?.disconnect()
      if (listenersAttached) {
        events.forEach((evt) => window.removeEventListener(evt, activate))
      }
      if (idleId && typeof idleWin.cancelIdleCallback === 'function') {
        idleWin.cancelIdleCallback(idleId)
      }
      if (timerId) window.clearTimeout(timerId)
    }
  }, [hydrated, readyForAuto3D, quality.requested])

  const shouldRun3D =
    hydrated &&
    (quality.requested !== 'auto' || readyForAuto3D) &&
    quality.effective !== 'low' &&
    !quality.reducedMotion &&
    quality.webglState === 'ok'

  // Recovery probe when Auto dropped to Rendah due to temporary slowdown
  useEffect(() => {
    const stage = stageRef.current
    if (
      !hydrated ||
      !stage ||
      quality.requested !== 'auto' ||
      quality.effective !== 'low' ||
      quality.reducedMotion ||
      quality.webglState !== 'ok' ||
      getRecoveryFailures() >= 2
    ) {
      return
    }

    let stopped = false
    let rafId = 0
    let backoffTimer = 0
    let inViewport = true
    let tabVisible = !document.hidden
    let frames = 0
    let windowStart = performance.now()
    let goodStreak = 0

    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (backoffTimer) {
        window.clearTimeout(backoffTimer)
        backoffTimer = 0
      }
    }

    const probe = (now: number) => {
      if (stopped || !inViewport || !tabVisible || getRecoveryFailures() >= 2) {
        rafId = 0
        return
      }
      if (!canAttemptAutoRecovery(now)) {
        rafId = 0
        frames = 0
        windowStart = now
        if (!backoffTimer) {
          backoffTimer = window.setTimeout(() => {
            backoffTimer = 0
            sync()
          }, 400)
        }
        return
      }
      frames += 1
      const elapsed = now - windowStart
      if (elapsed >= 800) {
        const fps = (frames * 1000) / elapsed
        frames = 0
        windowStart = now
        if (fps >= 42 && canAttemptAutoRecovery(now)) {
          goodStreak += 1
          if (goodStreak >= 2) {
            recordAutoRecover(now)
            rafId = 0
            return
          }
        } else {
          goodStreak = 0
        }
      }
      rafId = requestAnimationFrame(probe)
    }

    const sync = () => {
      if (stopped || getRecoveryFailures() >= 2) {
        stop()
        return
      }
      if (inViewport && tabVisible) {
        if (!rafId) {
          frames = 0
          windowStart = performance.now()
          rafId = requestAnimationFrame(probe)
        }
      } else {
        stop()
      }
    }

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const last = entries[entries.length - 1]
              if (last) {
                inViewport = last.isIntersecting
                sync()
              }
            },
            { threshold: 0.05 },
          )
        : null
    io?.observe(stage)

    const onVisibility = () => {
      tabVisible = !document.hidden
      sync()
    }
    document.addEventListener('visibilitychange', onVisibility)

    sync()
    return () => {
      stopped = true
      stop()
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [
    hydrated,
    quality.requested,
    quality.effective,
    quality.reducedMotion,
    quality.webglState,
  ])

  useEffect(() => {
    const stage = stageRef.current
    const host = hostRef.current
    if (!shouldRun3D || !stage || !host) {
      setCanvasReady(false)
      return
    }

    let disposed = false
    let rafId = 0
    let inViewport = true
    let tabVisible = !document.hidden
    let cleanupThree: (() => void) | null = null

    import('three')
      .then((THREE) => {
        if (disposed || !stageRef.current || !hostRef.current) return

        let renderer: InstanceType<typeof THREE.WebGLRenderer> | null = null
        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: quality.effective === 'high',
            powerPreference: 'low-power',
          })
        } catch {
          reportWebglState('unavailable')
          return
        }

        const geometries: InstanceType<typeof THREE.BufferGeometry>[] = []
        const materials: InstanceType<typeof THREE.Material>[] = []
        const canvas = renderer.domElement

        const stopLoop = () => {
          if (rafId) {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
        }

        const width = Math.max(180, stage.clientWidth || 260)
        const height = stage.clientHeight || 164
        renderer.setPixelRatio(
          Math.min(
            window.devicePixelRatio || 1,
            quality.effective === 'high' ? 2 : 1.25,
          ),
        )
        renderer.setSize(width, height, false)
        canvas.style.width = '100%'
        canvas.style.height = '100%'
        canvas.style.display = 'block'
        host.replaceChildren(canvas)
        setCanvasReady(true)

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
        camera.position.z = 4.2

        const outerGeo = new THREE.IcosahedronGeometry(
          1.15,
          quality.effective === 'high' ? 1 : 0,
        )
        const outerMat = new THREE.MeshBasicMaterial({
          color: 0xffcb70,
          wireframe: true,
          transparent: true,
          opacity: 0.72,
        })
        const outerMesh = new THREE.Mesh(outerGeo, outerMat)
        scene.add(outerMesh)
        geometries.push(outerGeo)
        materials.push(outerMat)

        const innerGeo = new THREE.OctahedronGeometry(0.55, 0)
        const innerMat = new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          wireframe: true,
          transparent: true,
          opacity: 0.85,
        })
        const innerMesh = new THREE.Mesh(innerGeo, innerMat)
        scene.add(innerMesh)
        geometries.push(innerGeo)
        materials.push(innerMat)

        const particleCount = quality.effective === 'high' ? 80 : 28
        const positions = new Float32Array(particleCount * 3)
        for (let i = 0; i < particleCount; i++) {
          const angle = (i / particleCount) * Math.PI * 2
          const radius = 1.45 + (i % 5) * 0.12
          positions[i * 3] = Math.cos(angle) * radius
          positions[i * 3 + 1] = Math.sin(angle * 1.5) * 0.65
          positions[i * 3 + 2] = Math.sin(angle) * radius * 0.6
        }
        const particleGeo = new THREE.BufferGeometry()
        particleGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(positions, 3),
        )
        const particleMat = new THREE.PointsMaterial({
          color: 0xfff8e9,
          size: quality.effective === 'high' ? 0.045 : 0.04,
          transparent: true,
          opacity: 0.75,
        })
        const points = new THREE.Points(particleGeo, particleMat)
        scene.add(points)
        geometries.push(particleGeo)
        materials.push(particleMat)

        let pointerX = 0
        let pointerY = 0
        const onPointerMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect()
          if (!rect.width || !rect.height) return
          pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5
          pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.5
        }
        stage.addEventListener('pointermove', onPointerMove, { passive: true })

        let frames = 0
        let windowStart = performance.now()
        let lowStreak = 0
        let highStreak = 0
        let healthyStreak = 0

        const renderFrame = (now: number) => {
          if (disposed || !inViewport || !tabVisible || !renderer) {
            rafId = 0
            return
          }

          if (quality.requested === 'auto') {
            frames += 1
            const elapsed = now - windowStart
            if (elapsed >= 900) {
              const fps = (frames * 1000) / elapsed
              frames = 0
              windowStart = now
              if (fps < 24) {
                lowStreak += 1
                highStreak = 0
                healthyStreak = 0
                if (lowStreak >= 1) {
                  recordAutoDrop(now)
                  rafId = 0
                  return
                }
              } else {
                lowStreak = 0
                healthyStreak += 1
                if (healthyStreak >= 4) {
                  markAutoStable()
                }
                if (fps >= 50) {
                  highStreak += 1
                  if (highStreak >= 2 && quality.effective !== 'high') {
                    reportMeasuredQuality('high')
                  }
                } else {
                  highStreak = 0
                }
              }
            }
          }

          pulseImpulseRef.current *= 0.92
          const scrollBoost = scrollProgressRef.current * 1.4
          const scale = 1 + pulseImpulseRef.current * 0.18
          outerMesh.scale.setScalar(scale)
          outerMesh.rotation.y += 0.006 + pulseImpulseRef.current * 0.03
          outerMesh.rotation.x +=
            (pointerY + scrollBoost * 0.25 - outerMesh.rotation.x) * 0.05
          outerMesh.rotation.z += (pointerX - outerMesh.rotation.z) * 0.05

          innerMesh.rotation.y -= 0.01
          innerMesh.rotation.x += 0.008
          points.rotation.y += 0.003

          renderer.render(scene, camera)
          rafId = requestAnimationFrame(renderFrame)
        }

        const syncLoop = () => {
          if (disposed || !renderer) return
          if (inViewport && tabVisible) {
            if (!rafId) {
              frames = 0
              windowStart = performance.now()
              rafId = requestAnimationFrame(renderFrame)
            }
          } else {
            stopLoop()
          }
        }

        const ro =
          typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(() => {
                if (disposed || !renderer) return
                const nextW = Math.max(180, stage.clientWidth || 260)
                const nextH = stage.clientHeight || 164
                renderer.setSize(nextW, nextH, false)
                camera.aspect = nextW / nextH
                camera.updateProjectionMatrix()
              })
            : null
        ro?.observe(stage)

        const io =
          typeof IntersectionObserver !== 'undefined'
            ? new IntersectionObserver(
                (entries) => {
                  const last = entries[entries.length - 1]
                  if (last) {
                    inViewport = last.isIntersecting
                    syncLoop()
                  }
                },
                { threshold: 0.05 },
              )
            : null
        io?.observe(stage)

        const onVisibility = () => {
          tabVisible = !document.hidden
          syncLoop()
        }
        document.addEventListener('visibilitychange', onVisibility)

        const releaseAll = () => {
          stopLoop()
          ro?.disconnect()
          io?.disconnect()
          document.removeEventListener('visibilitychange', onVisibility)
          stage.removeEventListener('pointermove', onPointerMove)
          canvas.removeEventListener('webglcontextlost', onContextLost)
          geometries.forEach((g) => g.dispose())
          materials.forEach((m) => m.dispose())
          renderer?.dispose()
          renderer = null
          host.replaceChildren()
          setCanvasReady(false)
        }

        const onContextLost = (e: Event) => {
          e.preventDefault()
          disposed = true
          releaseAll()
          reportWebglState('lost')
        }
        canvas.addEventListener('webglcontextlost', onContextLost, false)

        syncLoop()
        cleanupThree = releaseAll
      })
      .catch(() => {
        reportWebglState('unavailable')
      })

    return () => {
      disposed = true
      cleanupThree?.()
    }
  }, [shouldRun3D, quality.effective, quality.requested])

  const statusText = quality.reason
    ? `${quality.reason} · Mode efektif: ${qualityLabelId(quality.effective)}`
    : `Mode efektif: ${qualityLabelId(quality.effective)}`

  return (
    <button
      type="button"
      onClick={() => {
        pulseImpulseRef.current = 1
        setPulseCount((c) => c + 1)
        interactions.track('core:activate', null)
      }}
      className="group relative flex w-full flex-col items-center justify-center rounded-[18px] border border-[#fff8e9]/15 bg-[#0c0d1c]/80 p-4 text-center transition hover:border-[#ffcb70]/50"
      aria-label="Aktifkan inti sistem"
    >
      <div
        ref={stageRef}
        className="relative grid h-[164px] w-full max-w-[260px] place-items-center"
        aria-hidden="true"
      >
        {!canvasReady && <StaticCoreSvg pulsed={pulseCount > 0} />}
        <div
          ref={hostRef}
          className={
            canvasReady ? 'absolute inset-0' : 'pointer-events-none sr-only'
          }
        />
      </div>
      <span className="mt-2 font-mono text-[11px] font-semibold text-[#fff8e9]">
        Aktifkan inti sistem
      </span>
      <span className="mt-0.5 font-mono text-[11px] text-[#ffcb70]">
        {pulseCount > 0
          ? `Inti diaktifkan (${pulseCount}×) · ${statusText}`
          : statusText}
      </span>
    </button>
  )
}
