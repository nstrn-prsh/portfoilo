/**
 * Experience — orchestrates scroll, canvas, HUD and panels.
 *
 * Responsibilities:
 * - Renders a tall scroll track (the "story length") over a fixed canvas.
 * - Client-only canvas mount with WebGL capability detection → 2D fallback.
 * - Reduced-motion detection feeds Character/CameraRig.
 * - Keyboard navigation (PageUp/PageDown/arrows scroll between areas).
 */

'use client'

import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence } from 'framer-motion'
import { useScrollJourney, goToArea } from '@/hooks/useScrollJourney'
import { useJourneyUI } from '@/store/journey'
import { HUD } from './ui/HUD'
import { ContentPanels } from './ui/ContentPanels'
import { LoadingScreen } from './ui/LoadingScreen'
import { CvGate } from './CvGate'
import { NameTag } from './three/NameTag'
import { STOPS, SCROLL_VH_PER_AREA } from './layout'
import { areas } from '@/data/world'

const WorldCanvas = dynamic(
  () => import('./WorldCanvas').then((m) => m.WorldCanvas),
  { ssr: false, loading: () => null },
)

function hasWebGL(): boolean {
  try {
    if (window.location.search.includes('no3d')) return false // test/debug hook
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

export function Experience() {
  const [mounted, setMounted] = useState(false)
  const [webgl, setWebgl] = useState<boolean | null>(null) // null = undecided
  const [sceneReady, setSceneReady] = useState(false)
  const setPrefersReducedMotion = useJourneyUI((s) => s.setPrefersReducedMotion)
  const activeArea = useJourneyUI((s) => s.activeArea)
  const started = useJourneyUI((s) => s.started)
  const cvOpen = useJourneyUI((s) => s.cvOpen)

  useScrollJourney()

  useEffect(() => {
    // One-time capability probe, deferred a microtask so it never runs
    // synchronously inside the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => {
      setMounted(true)
      setWebgl(hasWebGL())
    })
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [setPrefersReducedMotion])

  // Keyboard navigation between areas (only while inside the world).
  useEffect(() => {
    if (cvOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      const idx = areas.findIndex((a) => a.id === activeArea)
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        goToArea(idx + 1)
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        goToArea(idx - 1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        goToArea(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        goToArea(areas.length - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeArea, cvOpen])

  const trackHeightVh = useMemo(
    () => SCROLL_VH_PER_AREA * (STOPS.length - 1) + 100,
    [],
  )

  // Scene "ready": after mount + a couple of frames for instancing/layout.
  useEffect(() => {
    if (!mounted || webgl === false) return
    const t = window.setTimeout(() => setSceneReady(true), 900)
    return () => window.clearTimeout(t)
  }, [mounted, webgl])

  return (
    <>
      {/* Scroll track — invisible, defines document height. Desktop only;
          mobile uses arrow buttons to move along the path instead. */}
      {webgl && started && <div className="hidden sm:block" style={{ height: `${trackHeightVh}vh` }} aria-hidden />}

      {/* Pre-warm the canvas behind the CV gate (frameloop='demand' until started). */}
      {mounted && webgl && (
        <>
          <WorldCanvas />
          <NameTag variant="nastaran" label="Nastaran" />
          <NameTag variant="javad" label="Javad" />
          <NameTag variant="jaber" label="Jaber" />
          <NameTag variant="maryam" label="Maryam" />
          <NameTag variant="behnam" label="Behnam" />
          <NameTag variant="siavash" label="Siavash" />
          <NameTag variant="parisa" label="Parisa" />
          <NameTag variant="poroshat" label="Porooshat" />
        </>
      )}

      {/* World UI appears once the visitor steps in. */}
      {started && mounted && webgl && (
        <>
          <HUD />
          <ContentPanels />
        </>
      )}

      {started && mounted && webgl === false && <Fallback2D />}

      {started && mounted && <LoadingScreen done={webgl === false || sceneReady} />}

      {/* CV-first landing — fades away on "Let's Explore My World", reopenable from the HUD. */}
      <AnimatePresence>{cvOpen && <CvGate />}</AnimatePresence>
    </>
  )
}

// Lazy-load the fallback only when needed.
import { lazy } from 'react'
const Fallback2D = lazy(() =>
  import('./Fallback2D').then((m) => ({ default: m.Fallback2D })),
)