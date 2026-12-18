import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAuto3DCoordinator } from '../../src/scene/autoPriority'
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

  it('G06-01: does not activate 3D if user scrolls past core while desk image is still loading', () => {
    let contentReady = false
    let stageVisible = true
    const scheduledCbs: Array<() => void> = []
    let cancelCount = 0
    let activatedCount = 0

    const coordinator = createAuto3DCoordinator({
      isContentReady: () => contentReady,
      isStageVisible: () => stageVisible,
      schedule: (cb) => {
        scheduledCbs.push(cb)
        return () => {
          cancelCount += 1
        }
      },
      onActivate: () => {
        activatedCount += 1
      },
    })

    expect(scheduledCbs.length).toBe(0)
    expect(coordinator.isActive()).toBe(false)

    // User scrolls past core before desk image finishes
    stageVisible = false
    coordinator.setStageVisible(false)

    // Desk image finishes loading while core is offscreen
    contentReady = true
    coordinator.setContentReady(true)
    expect(scheduledCbs.length).toBe(0)
    expect(activatedCount).toBe(0)
    expect(coordinator.isActive()).toBe(false)

    // User scrolls back to core -> now schedules and activates
    stageVisible = true
    coordinator.setStageVisible(true)
    expect(scheduledCbs.length).toBe(1)
    expect(activatedCount).toBe(0)

    scheduledCbs[0]?.()
    expect(activatedCount).toBe(1)
    expect(coordinator.isActive()).toBe(true)
    expect(cancelCount).toBe(1)

    coordinator.dispose()
  })

  it('G06-01: cancels pending schedule and re-validates visibility at activation time', () => {
    let contentReady = true
    let stageVisible = true
    const staleCbs: Array<() => void> = []
    let cancelled = false
    let activated = false

    const coordinator = createAuto3DCoordinator({
      isContentReady: () => contentReady,
      isStageVisible: () => stageVisible,
      schedule: (cb) => {
        staleCbs.push(cb)
        return () => {
          cancelled = true
        }
      },
      onActivate: () => {
        activated = true
      },
    })

    expect(staleCbs.length).toBe(1)

    // Core leaves viewport before scheduled callback fires
    stageVisible = false
    coordinator.setStageVisible(false)
    expect(cancelled).toBe(true)

    // Even if a stale callback or direct tryActivate runs, it re-validates
    staleCbs[0]?.()
    expect(coordinator.tryActivate()).toBe(false)
    expect(activated).toBe(false)
    expect(coordinator.isActive()).toBe(false)

    // Returning to viewport and settling content allows activation
    stageVisible = true
    contentReady = true
    coordinator.setStageVisible(true)
    expect(coordinator.tryActivate()).toBe(true)
    expect(activated).toBe(true)

    coordinator.dispose()
  })

  it('G06-01: respects reduced motion preference and failed image settlement', () => {
    vi.stubGlobal('window', {
      matchMedia: () => ({
        matches: true,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    })
    expect(getQualityState().reducedMotion).toBe(true)
    expect(getQualityState().effective).toBe('low')

    // Failed desk image counts as settled so coordinator can activate when visible
    let settled = false
    let visible = true
    let activated = false
    const coordinator = createAuto3DCoordinator({
      isContentReady: () => settled,
      isStageVisible: () => visible,
      schedule: (cb) => {
        cb()
        return () => {}
      },
      onActivate: () => {
        activated = true
      },
    })
    expect(activated).toBe(false)
    settled = true
    coordinator.setContentReady(true)
    expect(activated).toBe(true)
    coordinator.dispose()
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

  it('G06 cleanup: releases all remaining listeners/timers on activation and repeated cycles without stale interference', () => {
    let activeListeners = 0
    let activeTimers = 0
    const staleCallbacks: Array<() => void> = []

    for (let cycle = 0; cycle < 5; cycle++) {
      let activated = 0
      const coordinator = createAuto3DCoordinator({
        isContentReady: () => true,
        isStageVisible: () => true,
        schedule: (cb) => {
          activeListeners += 4 // pointerdown, keydown, scroll, touchstart
          activeTimers += 1
          staleCallbacks.push(cb)
          return () => {
            activeListeners = Math.max(0, activeListeners - 4)
            activeTimers = Math.max(0, activeTimers - 1)
          }
        },
        onActivate: () => {
          activated += 1
        },
      })

      expect(activeListeners).toBe(4)
      expect(activeTimers).toBe(1)

      // Trigger one listener -> must clean up all other listeners and timer
      staleCallbacks[cycle]?.()
      expect(activated).toBe(1)
      expect(activeListeners).toBe(0)
      expect(activeTimers).toBe(0)

      // Stale callback from earlier cycle cannot interfere
      staleCallbacks[0]?.()
      expect(activeListeners).toBe(0)
      expect(activeTimers).toBe(0)

      coordinator.dispose()
    }
  })
})
