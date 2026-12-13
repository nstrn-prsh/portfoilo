/**
 * CameraRig — glides along cameraCurve as the journey progresses,
 * always framing the character with a slight lead. Reduced motion snaps.
 */

'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import { journey } from '@/store/journey'
import { cameraCurve, pathCurve } from '@/world/layout'

const camPos = new Vector3()
const lookTarget = new Vector3()
const charPos = new Vector3()

export function CameraRig({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const initialised = useRef(false)

  useFrame(({ camera }, delta) => {
    const t = MathUtils.clamp(journey.current, 0, 1)

    cameraCurve.getPointAt(t, camPos)
    pathCurve.getPointAt(t, charPos)

    // Frame: camera on its curve, looking slightly ahead of the character
    // so upcoming scenery enters the shot naturally.
    lookTarget.copy(charPos)
    lookTarget.y += 1.2
    const ahead = Math.min(1, t + 0.03)
    pathCurve.getPointAt(ahead, charPos)
    lookTarget.lerp(charPos.setY(1.0), 0.35)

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
    camera.lookAt(lookTarget)
  })

  return null
}