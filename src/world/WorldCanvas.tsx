/**
 * WorldCanvas — the fixed full-viewport R3F canvas.
 *
 * Performance rules enforced here:
 * - frameloop stays 'always' (scroll smoothing needs it) but everything
 *   heavy is instanced; DPR clamped; adaptive quality via drei's PerformanceMonitor.
 * - Canvas is created client-only from the parent; never blocks first paint.
 */

'use client'

import { Suspense, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Terrain } from './three/Terrain'
import { Character } from './three/Character'
import { Duck } from './three/Duck'
import { NameTagAnchor } from './three/NameTag'
import { CameraRig } from './three/CameraRig'
import { AmbientSounds } from './three/AmbientSounds'
import { Landmarks } from './three/Landmarks'
import { journey, useJourneyUI } from '@/store/journey'

/** Bridges the R3F scene into window for debugging/inspection (dev only). */
function SceneBridge() {
  const { camera, scene } = useThree()
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return
    ;(window as unknown as Record<string, unknown>).__world = {
      camera,
      scene,
      journey,
      ui: useJourneyUI,
    }
    return () => {
      delete (window as unknown as Record<string, unknown>).__world
    }
  }, [camera, scene])
  return null
}

export function WorldCanvas() {
  const quality = useJourneyUI((s) => s.quality)
  const prefersReducedMotion = useJourneyUI((s) => s.prefersReducedMotion)
  const setQuality = useJourneyUI((s) => s.setQuality)
  const started = useJourneyUI((s) => s.started)

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        // 'demand' while the CV gate covers the scene: compiled & mounted, but
        // renders a single frame — zero idle GPU cost until the visitor steps in.
        frameloop={started ? 'always' : 'demand'}
        shadows={quality === 'high'}
        dpr={quality === 'high' ? [1, 1.75] : [0.75, 1]}
        camera={{ fov: 42, near: 0.5, far: 220, position: [0, 7, 12] }}
        gl={{
          antialias: quality === 'high',
          powerPreference: 'high-performance',
          alpha: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#bfe3f2')
        }}
        // Clicking empty world (ground/sky) closes any open drawer — R3F fires
        // this when a click misses every interactive object.
        onPointerMissed={() => useJourneyUI.getState().openPanel(null)}
      >
      <PerformanceMonitor
        onDecline={() => setQuality('low')}
        onIncline={() => setQuality('high')}
      >
        {/* Daylight coastal atmosphere */}
        <fog attach="fog" args={['#cfe9f5', 40, 140]} />
        <hemisphereLight args={['#dff3ff', '#e8d9b8', 0.75]} />
        <directionalLight
          position={[18, 26, 10]}
          intensity={1.6}
          color="#fff3e0"
          castShadow={quality === 'high'}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-30}
          shadow-camera-right={30}
          shadow-camera-top={30}
          shadow-camera-bottom={-30}
          shadow-camera-far={90}
          shadow-bias={-0.0004}
        />
        <ambientLight intensity={0.25} />

        <SceneBridge />
        <Suspense fallback={null}>
          <Terrain lowQuality={quality === 'low'} />
          <Landmarks />
          <Character reducedMotion={prefersReducedMotion} />
          <Duck reducedMotion={prefersReducedMotion} />
          <NameTagAnchor variant="nastaran" />
          <NameTagAnchor variant="javad" />
          <NameTagAnchor variant="jaber" />
          <NameTagAnchor variant="maryam" />
          <NameTagAnchor variant="behnam" />
          <NameTagAnchor variant="siavash" />
          <NameTagAnchor variant="parisa" />
          <NameTagAnchor variant="poroshat" />
          <CameraRig reducedMotion={prefersReducedMotion} />
          <AmbientSounds />
        </Suspense>
      </PerformanceMonitor>
      </Canvas>
    </div>
  )
}