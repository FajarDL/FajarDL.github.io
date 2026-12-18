import { useEffect, useState } from 'react'
import type { Quality } from '../contracts'
import { interactions } from '../lib/interactions'

export type FallbackReason =
  | 'Minim gerak aktif'
  | 'WebGL tidak tersedia'
  | 'Konteks WebGL terputus'
  | 'Penyesuaian performa otomatis'
  | null

export interface QualityState {
  requested: 'auto' | Quality
  effective: Quality
  reducedMotion: boolean
  webglState: 'ok' | 'unavailable' | 'lost'
  reason: FallbackReason
}

let measuredQuality: Quality = 'medium'
let webglState: 'ok' | 'unavailable' | 'lost' = 'ok'
const listeners = new Set<() => void>()
let initialized = false

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function getQualityState(): QualityState {
  const requested =
    typeof window === 'undefined' ? 'auto' : interactions.snapshot().quality
  const reducedMotion = readReducedMotion()

  if (reducedMotion) {
    return {
      requested,
      effective: 'low',
      reducedMotion: true,
      webglState,
      reason: 'Minim gerak aktif',
    }
  }
  if (webglState !== 'ok') {
    return {
      requested,
      effective: 'low',
      reducedMotion: false,
      webglState,
      reason:
        webglState === 'unavailable'
          ? 'WebGL tidak tersedia'
          : 'Konteks WebGL terputus',
    }
  }
  if (requested === 'low' || requested === 'medium' || requested === 'high') {
    return {
      requested,
      effective: requested,
      reducedMotion: false,
      webglState,
      reason: null,
    }
  }
  return {
    requested: 'auto',
    effective: measuredQuality,
    reducedMotion: false,
    webglState,
    reason: measuredQuality === 'low' ? 'Penyesuaian performa otomatis' : null,
  }
}

function notify() {
  listeners.forEach((fn) => fn())
}

function ensureInit() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  interactions.subscribe(notify)
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener?.('change', notify)
}

export function subscribeQuality(fn: () => void): () => void {
  ensureInit()
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function reportMeasuredQuality(next: Quality) {
  if (measuredQuality !== next) {
    measuredQuality = next
    notify()
  }
}

export function reportWebglState(next: 'ok' | 'unavailable' | 'lost') {
  if (webglState !== next) {
    webglState = next
    notify()
  }
}

export function qualityLabelId(q: Quality): string {
  return q === 'high' ? 'Tinggi' : q === 'medium' ? 'Sedang' : 'Rendah'
}

export function useQualityState(): QualityState {
  const [state, setState] = useState<QualityState>(() => getQualityState())

  useEffect(() => {
    const sync = () => setState(getQualityState())
    sync()
    return subscribeQuality(sync)
  }, [])

  return state
}
