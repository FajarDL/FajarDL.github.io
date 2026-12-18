import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Quality } from '../contracts'
import { interactions } from '../lib/interactions'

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
  const hostRef = useRef<HTMLDivElement | null>(null)
  const [pulseCount, setPulseCount] = useState(0)
  const [requested, setRequested] = useState<'auto' | Quality>('auto')
  const [effective, setEffective] = useState<Quality>('medium')
  const [reducedMotion, setReducedMotion] = useState(false)
  const [webglState, setWebglState] = useState<'ok' | 'unavailable' | 'lost'>(
    'ok',
  )
  const pulseImpulseRef = useRef(0)

  useEffect(() => {
    const sync = () => setRequested(interactions.snapshot().quality)
    sync()
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener?.('change', onMqChange)
    const unsub = interactions.subscribe(sync)
    return () => {
      mq.removeEventListener?.('change', onMqChange)
      unsub()
    }
  }, [])

  useEffect(() => {
    if (reducedMotion || requested === 'low') {
      setEffective('low')
      return
    }
    if (requested === 'high' || requested === 'medium') {
      setEffective(requested)
      return
    }

    // Mode Otomatis: mulai konservatif di medium lalu sesuaikan dari FPS nyata
    setEffective('medium')
    let frames = 0
    let rafId = 0
    const start = performance.now()

    const measure = (now: number) => {
      frames += 1
      const elapsed = now - start
      if (elapsed >= 900) {
        const fps = (frames * 1000) / elapsed
        setEffective(fps >= 48 ? 'high' : fps < 22 ? 'low' : 'medium')
        return
      }
      rafId = requestAnimationFrame(measure)
    }
    rafId = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(rafId)
  }, [requested, reducedMotion])

  useEffect(() => {
    const host = hostRef.current
    if (!host || effective === 'low' || reducedMotion) return

    let renderer: THREE.WebGLRenderer | null = null
    let rafId = 0
    let visible = true

    const geometries: THREE.BufferGeometry[] = []
    const materials: THREE.Material[] = []

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: effective === 'high',
        powerPreference: 'low-power',
      })
    } catch {
      setWebglState('unavailable')
      return
    }

    const canvas = renderer.domElement
    const onContextLost = (e: Event) => {
      e.preventDefault()
      setWebglState('lost')
    }
    canvas.addEventListener('webglcontextlost', onContextLost, false)

    const width = Math.max(180, host.clientWidth || 220)
    const height = 164
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, effective === 'high' ? 2 : 1.25),
    )
    renderer.setSize(width, height, false)
    canvas.style.width = '100%'
    canvas.style.height = `${height}px`
    canvas.style.display = 'block'
    host.replaceChildren(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.z = 4.2

    const outerGeo = new THREE.IcosahedronGeometry(
      1.15,
      effective === 'high' ? 1 : 0,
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

    const particleCount = effective === 'high' ? 80 : 28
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
      size: effective === 'high' ? 0.045 : 0.04,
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
      const rect = host.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.5
    }
    host.addEventListener('pointermove', onPointerMove, { passive: true })

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = Boolean(entries[0]?.isIntersecting)
            },
            { threshold: 0.05 },
          )
        : null
    io?.observe(host)

    const onVisibility = () => {
      visible = !document.hidden
    }
    document.addEventListener('visibilitychange', onVisibility)

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      if (!visible || !renderer) return

      pulseImpulseRef.current *= 0.92
      const scale = 1 + pulseImpulseRef.current * 0.18
      outerMesh.scale.setScalar(scale)
      outerMesh.rotation.y += 0.006 + pulseImpulseRef.current * 0.03
      outerMesh.rotation.x += (pointerY - outerMesh.rotation.x) * 0.05
      outerMesh.rotation.z += (pointerX - outerMesh.rotation.z) * 0.05

      innerMesh.rotation.y -= 0.01
      innerMesh.rotation.x += 0.008
      points.rotation.y += 0.003

      renderer.render(scene, camera)
    }
    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      host.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      renderer?.dispose()
      host.replaceChildren()
    }
  }, [effective, reducedMotion])

  const fallbackActive =
    effective === 'low' || reducedMotion || webglState !== 'ok'

  const statusText =
    webglState !== 'ok'
      ? 'WebGL tidak tersedia — tampilan statis aktif'
      : reducedMotion
        ? 'Minim gerak aktif — tampilan statis'
        : `Mode efektif: ${effective === 'high' ? 'Tinggi' : effective === 'medium' ? 'Sedang' : 'Rendah'}`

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
      {fallbackActive ? (
        <StaticCoreSvg pulsed={pulseCount > 0} />
      ) : (
        <div
          ref={hostRef}
          className="h-[164px] w-full max-w-[260px]"
          aria-hidden="true"
        />
      )}
      <span className="mt-2 font-mono text-[11px] text-[#ffcb70]">
        {pulseCount > 0
          ? `Inti diaktifkan (${pulseCount}×) · ${statusText}`
          : statusText}
      </span>
    </button>
  )
}
