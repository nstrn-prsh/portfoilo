/**
 * Scroll controller — bridges native scrolling to the 3D journey.
 *
 * A tall spacer div provides the scrollable document; a fixed Canvas renders
 * the world. Native scroll listener writes progress into the mutable
 * `journey` channel (no React re-renders); a rAF-throttled check updates the
 * low-frequency UI state (active area) in Zustand.
 */

'use client'

import { useEffect, useRef } from 'react'
import { useJourneyUI, setJourneyTarget, journey } from '@/store/journey'
import { STOPS, scrollToProgress, areaAtProgress } from '@/world/layout'
import type { AreaId } from '@/data/world'

const SCROLL_VH_PER_AREA = 130

export function useScrollJourney() {
  const setActiveArea = useJourneyUI((s) => s.setActiveArea)
  const lastArea = useRef<AreaId>('welcome')

  useEffect(() => {
    const scrollRange = () =>
      (SCROLL_VH_PER_AREA * (STOPS.length - 1) * window.innerHeight) / 100

    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const p = scrollToProgress(window.scrollY, scrollRange())
        setJourneyTarget(p)

        const area = areaAtProgress(p) as AreaId
        if (area !== lastArea.current) {
          lastArea.current = area
          setActiveArea(area)
        }
      })
    }

    // Restore position on reload instead of jumping mid-journey.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [setActiveArea])
}

/** Smooth-scroll to a given area index (used by nav dots). */
export function goToArea(index: number) {
  const per = (SCROLL_VH_PER_AREA * window.innerHeight) / 100
  const clamped = Math.min(STOPS.length - 1, Math.max(0, index))
  window.scrollTo({ top: per * clamped, behavior: 'smooth' })
}

/** Expose current smoothed progress for consumers that need it. */
export function currentProgress() {
  return journey.current
}