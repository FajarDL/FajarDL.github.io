import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  canAttemptAutoRecovery,
  getQualityState,
  getRecoveryFailures,
  recordAutoDrop,
  recordAutoRecover,
  resetAutoRecovery,
  resetQualityMeasurementForTest,
} from '../../src/scene/quality'

describe('G06 regression checks', () => {
  beforeEach(() => {
    resetQualityMeasurementForTest()
    vi.stubGlobal('window', {
      matchMedia: () => ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('G06-02: resets recovery limit when Otomatis is manually re-selected after two auto failures', () => {
    recordAutoDrop(1000)
    recordAutoRecover(3000)
    recordAutoDrop(4000)
    expect(getRecoveryFailures()).toBe(1)

    recordAutoRecover(13000)
    recordAutoDrop(14000)
    expect(getRecoveryFailures()).toBe(2)
    expect(canAttemptAutoRecovery(30000)).toBe(false)
    expect(getQualityState().effective).toBe('low')

    // Re-selecting Otomatis manually starts a fresh measurement cycle
    resetAutoRecovery()
    expect(getRecoveryFailures()).toBe(0)
    expect(canAttemptAutoRecovery(30001)).toBe(true)
    expect(getQualityState().requested).toBe('auto')
    expect(getQualityState().effective).toBe('medium')

    // Two-failure bound remains enforced on subsequent auto drops
    recordAutoDrop(31000)
    recordAutoRecover(33000)
    recordAutoDrop(34000)
    recordAutoRecover(43000)
    recordAutoDrop(44000)
    expect(getRecoveryFailures()).toBe(2)
    expect(canAttemptAutoRecovery(60000)).toBe(false)
  })

  it('G06-01: HybridCore Auto mode waits for MejaFajar image settlement and stage visibility', () => {
    const src = readFileSync(
      resolve(process.cwd(), 'src/scene/HybridCore.tsx'),
      'utf8',
    )
    expect(src).toContain('astro-island[component-export="MejaFajar"] img')
    expect(src).toContain('deskImg.complete')
    expect(src).toContain('IntersectionObserver')
    expect(src).toContain("if (quality.requested !== 'auto')")
  })

  it('G06: MejaFajar uses responsive AVIF/WebP picture sources with PNG fallback', () => {
    const src = readFileSync(
      resolve(process.cwd(), 'src/ui/MejaFajar.tsx'),
      'utf8',
    )
    expect(src).toContain('<picture>')
    expect(src).toContain('type="image/avif"')
    expect(src).toContain('type="image/webp"')
    expect(src).toContain('/visual/meja-fajar.png')
    expect(src).toContain('fetchPriority="high"')
  })
})
