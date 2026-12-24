import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { HybridCore } from '../../src/scene/HybridCore'
import {
  getQualityState,
  recordAutoDrop,
  recordAutoRecover,
  resetQualityMeasurementForTest,
} from '../../src/scene/quality'
import { GraphicsControl } from '../../src/ui/Modules'

describe('G09 status layout stability', () => {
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

  it('reserves line-height-based status space in HybridCore and GraphicsControl across auto drop and recovery', () => {
    const prefs = {
      qualityRequested: 'auto' as const,
      qualityEffective: 'medium' as const,
    }

    const coreHtml = renderToStaticMarkup(<HybridCore />)
    const ctrlHtml = renderToStaticMarkup(
      <GraphicsControl preferences={prefs} />,
    )
    expect(coreHtml).toContain('min-h-[3lh]')
    expect(coreHtml).toContain('min-[900px]:min-h-[2lh]')
    expect(coreHtml).not.toContain('lg:min-h-0')
    expect(coreHtml).toContain('Mode efektif: Sedang')

    expect(ctrlHtml).toContain('min-h-[2lh]')
    expect(ctrlHtml).not.toContain('lg:min-h-0')
    expect(ctrlHtml).toContain('Efektif: Sedang')

    expect(getQualityState().effective).toBe('medium')
    expect(getQualityState().reason).toBeNull()

    recordAutoDrop(1000)
    expect(getQualityState().effective).toBe('low')
    expect(getQualityState().reason).toBe('Penyesuaian performa otomatis')

    recordAutoRecover(3000)
    expect(getQualityState().effective).toBe('medium')
    expect(getQualityState().reason).toBeNull()
  })
})
