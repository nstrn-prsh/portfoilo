/**
 * CameraRig — glides along cameraCurve as the journey progresses,
 * always framing the character with a slight lead. Reduced motion snaps.
 *
 * Click-and-drag orbits the camera around the current lookAt target;
 * releasing lets it spring back to the scroll-driven spline position.
 */

'use client'

import { useCallback, useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Quaternion, Vector3 } from 'three'
import { journey } from '@/store/journey'
import { cameraCurve, pathCurve } from '@/world/layout'

const camPos = new Vector3()
const lookTarget = new Vector3()
const charPos = new Vector3()

/** Orbit state — yaw (horizontal) and pitch (vertical) offsets in radians. */
interface OrbitState {
  dragging: boolean
  prevX: number
  prevY: number
  yaw: number
  pitch: number
}

/** Max orbit angles — keeps the nudge subtle (≈8°). */
const MAX_YAW = 0.14
const MAX_PITCH = 0.10
/** Sensitivity — how much the orbit follows the pointer. */
const YAW_SENSITIVITY = 0.0015
const PITCH_SENSITIVITY = 0.0012

export function CameraRig({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const initialised = useRef(false)
  const { gl } = useThree()

  const orbit = useRef<OrbitState>({
    dragging: false,
    prevX: 0,
    prevY: 0,
    yaw: 0,
    pitch: 0,
  })

  // Pointer handlers for click-to-orbit (disabled on mobile / touch)
  const onPointerDown = useCallback((e: PointerEvent) => {
    // Only left button, and skip on touch devices (mobile)
    if (e.button !== 0) return
    if (e.pointerType === 'touch') return
    const o = orbit.current
    o.dragging = true
    o.prevX = e.clientX
    o.prevY = e.clientY
  }, [])

  const onPointerMove = useCallback((e: PointerEvent) => {
    const o = orbit.current
    if (!o.dragging) return
    const dx = e.clientX - o.prevX
    const dy = e.clientY - o.prevY
    o.prevX = e.clientX
    o.prevY = e.clientY
    // Apply rotation: horizontal drag = yaw, vertical drag = pitch (subtle)
    o.yaw = MathUtils.clamp(o.yaw + dx * YAW_SENSITIVITY, -MAX_YAW, MAX_YAW)
    o.pitch = MathUtils.clamp(o.pitch + dy * PITCH_SENSITIVITY, -MAX_PITCH, MAX_PITCH)
  }, [])

  const onPointerUp = useCallback(() => {
    orbit.current.dragging = false
  }, [])

  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [gl, onPointerDown, onPointerMove, onPointerUp])

  useFrame(({ camera }, delta) => {
    const t = MathUtils.clamp(journey.current, 0, 1)
    const o = orbit.current

    cameraCurve.getPointAt(t, camPos)
    pathCurve.getPointAt(t, charPos)

    // Frame: camera on its curve, looking slightly ahead of the character
    lookTarget.copy(charPos)
    lookTarget.y += 1.2
    const ahead = Math.min(1, t + 0.03)
    pathCurve.getPointAt(ahead, charPos)
    lookTarget.lerp(charPos.setY(1.0), 0.35)

    // When not dragging, spring orbit offsets back to zero
    if (!o.dragging) {
      const decay = 1 - Math.pow(0.02, delta)
      o.yaw = MathUtils.lerp(o.yaw, 0, decay)
      o.pitch = MathUtils.lerp(o.pitch, 0, decay)
    }

    if (!initialised.current) {
      camera.position.copy(camPos)
      initialised.current = true
    } else if (reducedMotion) {
      camera.position.copy(camPos)
    } else {
      camera.position.x = MathUtils.damp(camera.position.x, camPos.x, 3, delta)
      camera.position.y = MathUtils.damp(camera.position.y, camPos.y, 3, delta)
      camera.position.z = MathUtils.damp(camera.position.z, camPos.z, 3, delta)
    }

    // Apply orbit offset: rotate camera position around the lookAt target
    if (Math.abs(o.yaw) > 0.001 || Math.abs(o.pitch) > 0.001) {
      const offset = camera.position.clone().sub(lookTarget)
      const quat = new Quaternion()

      // Yaw: rotate around Y axis
      quat.setFromAxisAngle(new Vector3(0, 1, 0), o.yaw)
      offset.applyQuaternion(quat)

      // Pitch: rotate around the camera's local right axis
      const right = new Vector3().crossVectors(offset, new Vector3(0, 1, 0)).normalize()
      quat.setFromAxisAngle(right, o.pitch)
      offset.applyQuaternion(quat)

      camera.position.copy(lookTarget).add(offset)
    }

    camera.lookAt(lookTarget)
  })

  return null
}