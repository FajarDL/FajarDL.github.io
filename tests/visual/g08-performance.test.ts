import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAuto3DCoordinator } from '../../src/scene/autoPriority'
import {
  getQualityState,
  resetQualityMeasurementForTest,
} from '../../src/scene/quality'
import {
  isScrollMotionAllowed,
  shouldAnimateSectionEntrance,
} from '../../src/scene/scrollMotion'
import { badges, interactions } from '../../src/lib/interactions'

describe('G08 performance & hydration behavior', () => {
  beforeEach(() => {
    resetQualityMeasurementForTest()
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('G08-01: blocks scroll motion download when quality is low or prefers-reduced-motion is active', () => {
    vi.stubGlobal('window', {
      matchMedia: () => ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    })

    // Normal mode allows scroll motion
    expect(isScrollMotionAllowed(getQualityState(), false)).toBe(true)

    // System reduced motion blocks scroll motion even before hook re-render
    expect(isScrollMotionAllowed(getQualityState(), true)).toBe(false)

    // Stored low quality blocks scroll motion
    interactions.setQuality('low')
    expect(isScrollMotionAllowed(getQualityState(), false)).toBe(false)

    // Restoring auto re-enables scroll motion
    interactions.setQuality('auto')
    expect(isScrollMotionAllowed(getQualityState(), false)).toBe(true)
  })

  it('G08-02: skips entrance animation for sections already visible, partially visible, or scrolled past', () => {
    // 390x844 viewport with #katalog-proyek at top=99.5px
    expect(shouldAnimateSectionEntrance(99.5, 844)).toBe(false)
    // 1440x900 viewport with #katalog-proyek at top=99.58px
    expect(shouldAnimateSectionEntrance(99.58, 900)).toBe(false)
    // Section already scrolled above viewport
    expect(shouldAnimateSectionEntrance(-240, 900)).toBe(false)
    // Partially visible near bottom edge (between 92% and 100% of viewport)
    expect(shouldAnimateSectionEntrance(830, 900)).toBe(false)
    expect(shouldAnimateSectionEntrance(899, 900)).toBe(false)
    // Exactly at or below viewport bottom edge -> animate on scroll
    expect(shouldAnimateSectionEntrance(900, 900)).toBe(true)
    expect(shouldAnimateSectionEntrance(920, 900)).toBe(true)
  })

  it('G08 WebGL Auto: does not activate when tab is hidden and cancels pending schedule', () => {
    let tabHidden = false
    const contentReady = true
    const scheduledCbs: Array<() => void> = []
    let cancelled = 0
    let activated = 0

    const coordinator = createAuto3DCoordinator({
      isContentReady: () => contentReady,
      isStageVisible: () => !tabHidden,
      schedule: (cb) => {
        scheduledCbs.push(cb)
        return () => {
          cancelled += 1
        }
      },
      onActivate: () => {
        activated += 1
      },
    })

    expect(scheduledCbs.length).toBe(1)

    // Tab becomes hidden before idle timer completes
    tabHidden = true
    coordinator.setStageVisible(false)
    expect(cancelled).toBe(1)

    // Even if stale callback runs, hidden tab blocks activation
    scheduledCbs[0]?.()
    expect(coordinator.tryActivate()).toBe(false)
    expect(activated).toBe(0)

    // Tab becomes visible again -> schedules and activates
    tabHidden = false
    coordinator.setStageVisible(true)
    expect(scheduledCbs.length).toBe(2)
    scheduledCbs[1]?.()
    expect(activated).toBe(1)
    expect(coordinator.isActive()).toBe(true)

    coordinator.dispose()
  })

  it('G08 AchievementsPanel hydration: retains core and terminal badges unlocked before mount and deduplicates notices', () => {
    interactions.track('core:activate', null)
    interactions.track('terminal:open', null)
    const snap = interactions.snapshot()
    expect(snap.earned).toContain('core')
    expect(snap.earned).toContain('terminal')
    expect(badges.core).toBe('Kontak Pertama')
    expect(badges.terminal).toBe('Akses Terminal')

    const firstNotices = interactions.takeNotices()
    expect(firstNotices.length).toBeGreaterThanOrEqual(1)

    // Re-tracking the same actions does not emit duplicate notices
    interactions.track('core:activate', null)
    interactions.track('terminal:open', null)
    const secondNotices = interactions.takeNotices()
    expect(secondNotices).toEqual([])
  })
})
