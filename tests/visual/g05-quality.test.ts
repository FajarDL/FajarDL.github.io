import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  canAttemptAutoRecovery,
  getQualityState,
  getRecoveryFailures,
  markAutoStable,
  qualityLabelId,
  recordAutoDrop,
  recordAutoRecover,
  reportMeasuredQuality,
  reportWebglState,
  resetQualityMeasurementForTest,
} from '../../src/scene/quality'

describe('G05 quality store', () => {
  beforeEach(() => {
    resetQualityMeasurementForTest()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns stable server snapshot and Indonesian labels', () => {
    const state = getQualityState()
    expect(state.requested).toBe('auto')
    expect(state.effective).toBe('medium')
    expect(state.reason).toBeNull()
    expect(qualityLabelId('high')).toBe('Tinggi')
    expect(qualityLabelId('medium')).toBe('Sedang')
    expect(qualityLabelId('low')).toBe('Rendah')
  })

  it('recovers from temporary low measurement and webgl fallback', () => {
    vi.stubGlobal('window', {
      matchMedia: () => ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    })

    reportMeasuredQuality('low')
    expect(getQualityState().effective).toBe('low')
    expect(getQualityState().reason).toBe('Penyesuaian performa otomatis')

    reportMeasuredQuality('medium')
    expect(getQualityState().effective).toBe('medium')
    expect(getQualityState().reason).toBeNull()

    reportWebglState('lost')
    expect(getQualityState().effective).toBe('low')
    expect(getQualityState().reason).toBe('Konteks WebGL terputus')
  })

  it('bounds repeated auto-recovery attempts under sustained 3D load and resets on stability', () => {
    vi.stubGlobal('window', {
      matchMedia: () => ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    })

    // Initial drop at t=1000
    recordAutoDrop(1000)
    expect(getQualityState().effective).toBe('low')
    expect(getRecoveryFailures()).toBe(0)
    expect(canAttemptAutoRecovery(2000)).toBe(false)
    expect(canAttemptAutoRecovery(2600)).toBe(true)

    // First recovery at t=3000 -> quick failure at t=4000
    recordAutoRecover(3000)
    recordAutoDrop(4000)
    expect(getRecoveryFailures()).toBe(1)
    expect(canAttemptAutoRecovery(8000)).toBe(false)
    expect(canAttemptAutoRecovery(12500)).toBe(true)

    // Second recovery at t=13000 -> quick failure at t=14000 -> stops auto probing
    recordAutoRecover(13000)
    recordAutoDrop(14000)
    expect(getRecoveryFailures()).toBe(2)
    expect(canAttemptAutoRecovery(35000)).toBe(false)

    // Stability resets failure count
    markAutoStable()
    expect(getRecoveryFailures()).toBe(0)
  })
})
