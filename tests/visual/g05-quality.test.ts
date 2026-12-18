import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getQualityState,
  qualityLabelId,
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
})
