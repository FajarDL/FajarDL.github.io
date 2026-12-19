import type { QualityState } from './quality'

export function isScrollMotionAllowed(
  state: Pick<QualityState, 'effective' | 'reducedMotion'>,
  prefersReducedMotion: boolean,
): boolean {
  return (
    state.effective !== 'low' && !state.reducedMotion && !prefersReducedMotion
  )
}

export function shouldAnimateSectionEntrance(
  rectTop: number,
  viewportHeight: number,
): boolean {
  return rectTop >= viewportHeight * 0.92
}
