/**
 * NameTag — floating DOM labels above characters' heads (Nastaran, Javad).
 *
 * Split in two so the DOM chips never enter the R3F reconciler (which would
 * try to instantiate them as THREE objects) and drei's <Html> is avoided
 * entirely (its nested React root races React 19's concurrent unmounting):
 *
 * - <NameTagAnchor variant /> lives INSIDE the Canvas: pure hooks, returns
 *   null, and projects that character's world-space anchor to screen space.
 * - <NameTag variant label /> lives OUTSIDE the Canvas: the actual DOM chip,
 *   moved with a GPU-friendly transform on its own rAF loop.
 *
 * Each character has a module-level anchor/screen pair that both halves share.
 */

'use client'

import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'

export type TagVariant = 'nastaran' | 'javad' | 'jaber' | 'maryam' | 'behnam' | 'siavash' | 'parisa' | 'poroshat'

interface TagScreen {
  x: number
  y: number
  visible: boolean
}

/** World-space point above each character's head, written every frame. */
export const nameTagAnchor = new Vector3()
export const javadTagAnchor = new Vector3()
export const jaberTagAnchor = new Vector3()
export const maryamTagAnchor = new Vector3()
export const behnamTagAnchor = new Vector3()
export const siavashTagAnchor = new Vector3()
export const parisaTagAnchor = new Vector3()
export const poroshatTagAnchor = new Vector3()

/** Screen-space projection of each anchor, written by NameTagAnchor. */
const nameTagScreen: TagScreen = { x: 0, y: 0, visible: false }
const javadTagScreen: TagScreen = { x: 0, y: 0, visible: false }
const jaberTagScreen: TagScreen = { x: 0, y: 0, visible: false }
const maryamTagScreen: TagScreen = { x: 0, y: 0, visible: false }
const behnamTagScreen: TagScreen = { x: 0, y: 0, visible: false }
const siavashTagScreen: TagScreen = { x: 0, y: 0, visible: false }
const parisaTagScreen: TagScreen = { x: 0, y: 0, visible: false }
const poroshatTagScreen: TagScreen = { x: 0, y: 0, visible: false }

function anchorFor(variant: TagVariant): Vector3 {
  if (variant === 'javad') return javadTagAnchor
  if (variant === 'jaber') return jaberTagAnchor
  if (variant === 'maryam') return maryamTagAnchor
  if (variant === 'behnam') return behnamTagAnchor
  if (variant === 'siavash') return siavashTagAnchor
  if (variant === 'parisa') return parisaTagAnchor
  if (variant === 'poroshat') return poroshatTagAnchor
  return nameTagAnchor
}

function screenFor(variant: TagVariant): TagScreen {
  if (variant === 'javad') return javadTagScreen
  if (variant === 'jaber') return jaberTagScreen
  if (variant === 'maryam') return maryamTagScreen
  if (variant === 'behnam') return behnamTagScreen
  if (variant === 'siavash') return siavashTagScreen
  if (variant === 'parisa') return parisaTagScreen
  if (variant === 'poroshat') return poroshatTagScreen
  return nameTagScreen
}

const projected = new Vector3()

/** Inside the Canvas — projects the anchor, returns nothing to render. */
export function NameTagAnchor({ variant }: { variant: TagVariant }) {
  const { camera, size } = useThree()

  useFrame(() => {
    const anchor = anchorFor(variant)
    const screen = screenFor(variant)
    projected.copy(anchor).project(camera)
    const p = projected
    const x = (p.x * 0.5 + 0.5) * size.width
    const y = (-p.y * 0.5 + 0.5) * size.height
    // Hide when behind the camera, or when the character is off-frame —
    // otherwise chips would slide along the screen edges.
    const margin = 80
    screen.visible =
      p.z > -1 &&
      p.z < 1 &&
      x > -margin &&
      x < size.width + margin &&
      y > -margin &&
      y < size.height + margin
    screen.x = x
    screen.y = y
  })

  return null
}

/** Outside the Canvas — the visible chip, positioned every animation frame. */
export function NameTag({ variant, label }: { variant: TagVariant; label: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const screen = screenFor(variant)
    let raf = 0
    const loop = () => {
      const el = ref.current
      if (el) {
        el.style.opacity = screen.visible ? '1' : '0'
        el.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0) translate(-50%, -130%)`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [variant])

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed left-0 top-0 z-20 whitespace-nowrap rounded-full border border-white/10 bg-slate-900/60 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur-md select-none"
      style={{ opacity: 0 }}
      aria-hidden
    >
      {label}
    </div>
  )
}