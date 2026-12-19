import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAuto3DCoordinator } from '../../src/scene/autoPriority'
import { badges, interactions } from '../../src/lib/interactions'

describe('G08 performance & hydration behavior', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('G08 WebGL Auto: does not activate when tab is hidden and cancels pending schedule', () => {
    let tabHidden = false
    let contentReady = true
    let scheduledCbs: Array<() => void> = []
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

  it('G08 AchievementsPanel hydration: retains badges unlocked before mount and deduplicates notices', () => {
    interactions.track('core:activate', null)
    const snap = interactions.snapshot()
    expect(snap.earned).toContain('core')
    expect(badges.core).toBe('Kontak Pertama')

    const firstNotices = interactions.takeNotices()
    expect(firstNotices.length).toBeGreaterThanOrEqual(1)

    // Re-tracking the same action does not emit duplicate notice
    interactions.track('core:activate', null)
    const secondNotices = interactions.takeNotices()
    expect(secondNotices).toEqual([])
  })
})
