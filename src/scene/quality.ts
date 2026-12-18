import { useSyncExternalStore } from 'react'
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

const SERVER_SNAPSHOT: QualityState = {
  requested: 'auto',
  effective: 'medium',
  reducedMotion: false,
  webglState: 'ok',
  reason: null,
}

const MAX_RECOVERY_ATTEMPTS = 2
const QUICK_FAIL_WINDOW_MS = 6000
const BACKOFF_SCHEDULE_MS = [1500, 8000]

let measuredQuality: Quality = 'medium'
let lastRequested: 'auto' | Quality | null = null
let webglState: 'ok' | 'unavailable' | 'lost' = 'ok'
let cachedState: QualityState = SERVER_SNAPSHOT
let recoveryFailures = 0
let lastAutoDropAt = 0
let lastAutoRecoverAt = 0
const listeners = new Set<() => void>()
let initialized = false

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function computeQualityState(): QualityState {
  if (typeof window === 'undefined') return SERVER_SNAPSHOT
  const requested = interactions.snapshot().quality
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

function statesEqual(a: QualityState, b: QualityState): boolean {
  return (
    a.requested === b.requested &&
    a.effective === b.effective &&
    a.reducedMotion === b.reducedMotion &&
    a.webglState === b.webglState &&
    a.reason === b.reason
  )
}

export function getQualityState(): QualityState {
  const next = computeQualityState()
  if (!statesEqual(cachedState, next)) {
    cachedState = next
  }
  return cachedState
}

function notify() {
  if (typeof window !== 'undefined') {
    const req = interactions.snapshot().quality
    if (lastRequested !== null && lastRequested !== req && req === 'auto') {
      measuredQuality = 'medium'
      recoveryFailures = 0
      lastAutoDropAt = 0
      lastAutoRecoverAt = 0
    }
    lastRequested = req
  }
  getQualityState()
  listeners.forEach((fn) => fn())
}

function ensureInit() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  lastRequested = interactions.snapshot().quality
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

export function recordAutoDrop(now: number = Date.now()) {
  if (
    lastAutoRecoverAt > 0 &&
    now - lastAutoRecoverAt <= QUICK_FAIL_WINDOW_MS
  ) {
    recoveryFailures += 1
  }
  lastAutoDropAt = now
  reportMeasuredQuality('low')
}

export function recordAutoRecover(now: number = Date.now()) {
  lastAutoRecoverAt = now
  reportMeasuredQuality('medium')
}

export function markAutoStable() {
  recoveryFailures = 0
}

export function resetAutoRecovery() {
  measuredQuality = 'medium'
  recoveryFailures = 0
  lastAutoDropAt = 0
  lastAutoRecoverAt = 0
  lastRequested = 'auto'
  notify()
}

export function canAttemptAutoRecovery(now: number = Date.now()): boolean {
  if (recoveryFailures >= MAX_RECOVERY_ATTEMPTS) return false
  const waitMs =
    BACKOFF_SCHEDULE_MS[
      Math.min(recoveryFailures, BACKOFF_SCHEDULE_MS.length - 1)
    ] ?? 8000
  return lastAutoDropAt === 0 || now - lastAutoDropAt >= waitMs
}

export function getRecoveryFailures(): number {
  return recoveryFailures
}

export function reportWebglState(next: 'ok' | 'unavailable' | 'lost') {
  if (webglState !== next) {
    webglState = next
    notify()
  }
}

export function resetQualityMeasurementForTest() {
  measuredQuality = 'medium'
  lastRequested = null
  webglState = 'ok'
  recoveryFailures = 0
  lastAutoDropAt = 0
  lastAutoRecoverAt = 0
  cachedState = SERVER_SNAPSHOT
}

export function qualityLabelId(q: Quality): string {
  return q === 'high' ? 'Tinggi' : q === 'medium' ? 'Sedang' : 'Rendah'
}

export function useQualityState(): QualityState {
  return useSyncExternalStore(
    subscribeQuality,
    getQualityState,
    () => SERVER_SNAPSHOT,
  )
}
