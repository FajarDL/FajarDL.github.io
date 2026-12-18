export interface Auto3DSignals {
  isContentReady: () => boolean
  isStageVisible: () => boolean
  schedule: (cb: () => void) => () => void
  onActivate: () => void
}

export interface Auto3DCoordinator {
  setContentReady: (ready: boolean) => void
  setStageVisible: (visible: boolean) => void
  tryActivate: () => boolean
  isActive: () => boolean
  dispose: () => void
}

export function createAuto3DCoordinator(
  signals: Auto3DSignals,
): Auto3DCoordinator {
  let active = false
  let disposed = false
  let contentReady = signals.isContentReady()
  let stageVisible = signals.isStageVisible()
  let cancelPending: (() => void) | null = null

  const clearPending = () => {
    if (cancelPending) {
      cancelPending()
      cancelPending = null
    }
  }

  const tryActivate = (): boolean => {
    if (disposed || active) return false
    contentReady = signals.isContentReady()
    stageVisible = signals.isStageVisible()
    if (!contentReady || !stageVisible) {
      clearPending()
      return false
    }
    active = true
    clearPending()
    signals.onActivate()
    return true
  }

  const evaluate = () => {
    if (disposed || active) return
    if (!contentReady || !stageVisible) {
      clearPending()
      return
    }
    if (!cancelPending) {
      cancelPending = signals.schedule(() => {
        cancelPending = null
        tryActivate()
      })
    }
  }

  evaluate()

  return {
    setContentReady(ready: boolean) {
      contentReady = ready
      evaluate()
    },
    setStageVisible(visible: boolean) {
      stageVisible = visible
      evaluate()
    },
    tryActivate,
    isActive: () => active,
    dispose() {
      disposed = true
      clearPending()
    },
  }
}
