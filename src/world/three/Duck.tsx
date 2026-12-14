/**
 * Duck — a yellow rubber-duckie companion waddling behind the character.
 *
 * Follows the same journey spline with a fixed gap (offset opposite the
 * travel tangent). Procedural waddle gait, bobbing head and idle glances.
 * Purely procedural; no GLB.
 */

'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, Group, MathUtils, Vector3 } from 'three'
import { journey } from '@/store/journey'
import { pathCurve, STOPS } from '@/world/layout'

const BODY = new Color('#ffd54f') // rubber-duckie yellow
const BEAK = new Color('#fb8c00')
const DARK = new Color('#3b2f2f')

const tmpPos = new Vector3()
const tmpTan = new Vector3()
const tmpRight = new Vector3()
const tmpFollow = new Vector3()
const tmpSwim = new Vector3()
const tmpDir = new Vector3()
const UP = new Vector3(0, 1, 0)

const GAP = 1.35 // distance behind the character
const SIDE = 0.4 // lateral offset so both fit on the boardwalk

// Swim lane in the Contact lake (relative to the contact stop): a small
// ellipse centred in the open water, well clear of the grassy hills that
// ring the far shore — the duck never paddles onto land.
const SWIM_CENTER_X = STOPS[6].stop.x
const SWIM_CENTER_Z = STOPS[6].stop.z - 3
const SWIM_RX = 1.2
const SWIM_RZ = 0.9

export function Duck({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const root = useRef<Group>(null)
  const bodyGroup = useRef<Group>(null)
  const head = useRef<Group>(null)
  const leftFoot = useRef<Group>(null)
  const rightFoot = useRef<Group>(null)

  const state = useRef({ phase: 0, speed: 0, heading: 0, lastT: 0, dir: 1 })

  useFrame(({ clock }, delta) => {
    const g = root.current
    if (!g) return
    const s = state.current

    const t = MathUtils.clamp(journey.current, 0, 1)
    pathCurve.getPointAt(t, tmpPos)
    pathCurve.getTangentAt(t, tmpTan)
    tmpRight.crossVectors(tmpTan, UP).normalize()

    // Travel direction of the character: forward when scroll rises, backward
    // when it dips. The duck always waddles BEHIND her, so the trailing
    // offset flips when she turns around to walk back down the road.
    const dt = t - s.lastT
    if (dt > 1e-6) s.dir = 1
    else if (dt < -1e-6) s.dir = -1
    s.lastT = t

    // Where the duck waddles when following her.
    tmpFollow.copy(tmpPos).addScaledVector(tmpTan, -GAP * s.dir).addScaledVector(tmpRight, SIDE)
    tmpFollow.y = 0

    // Once the journey nears the last pier the duck glides onto the lake and
    // paddles lazy ellipses there for the rest of the visit.
    const swimBlend = reducedMotion
      ? t > 0.93
        ? 1
        : 0
      : MathUtils.smoothstep(t, 0.87, 0.95)
    const a = clock.elapsedTime * 0.55
    tmpSwim.set(
      SWIM_CENTER_X + Math.cos(a) * SWIM_RX,
      0,
      SWIM_CENTER_Z + Math.sin(a) * SWIM_RZ,
    )

    // Blend the two behaviors into one target, tracking speed against it.
    const target = tmpFollow.lerp(tmpSwim, swimBlend)
    const dist = g.position.distanceTo(target)
    const speed = dist / Math.max(delta, 1e-4)
    s.speed = MathUtils.lerp(s.speed, speed, 0.2)
    // Damped follow (instead of snapping): when the trail flips as she turns
    // around, the duck scurries around her to the new spot instead of
    // teleporting through her.
    g.position.x = MathUtils.damp(g.position.x, target.x, 6, delta)
    g.position.z = MathUtils.damp(g.position.z, target.z, 6, delta)
    g.position.y = 0

    // Face the blended travel direction. When trailing her backward walk the
    // duck turns around too, so it always faces down the road it waddles.
    tmpDir.set(-Math.sin(a) * SWIM_RX, 0, Math.cos(a) * SWIM_RZ)
    const dir = tmpTan.lerp(tmpDir, swimBlend)
    let heading = Math.atan2(dir.x, dir.z)
    if (swimBlend < 0.5 && s.dir < 0) heading += Math.PI
    if (!s.heading) g.rotation.y = heading
    g.rotation.y = MathUtils.damp(g.rotation.y, heading, 8, delta)
    s.heading = heading

    // Waddle while following; float + gentle roll while swimming.
    const walkBlend = reducedMotion ? 0 : MathUtils.clamp(s.speed / 2.5, 0, 1)
    s.phase += delta * (8 + s.speed * 2.5)

    if (bodyGroup.current) {
      const waddleBob = Math.abs(Math.sin(s.phase)) * 0.03 * walkBlend * (1 - swimBlend)
      const floatBob =
        swimBlend * (0.04 + (reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.9) * 0.05))
      bodyGroup.current.position.y = waddleBob + floatBob
      bodyGroup.current.rotation.z =
        Math.sin(s.phase) * 0.14 * walkBlend * (1 - swimBlend) +
        (reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.3) * 0.05 * swimBlend)
    }

    // Feet tap while waddling, paddle while swimming.
    if (leftFoot.current && rightFoot.current) {
      const tap = Math.sin(s.phase) * 0.55 * walkBlend * (1 - swimBlend)
      const paddle = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 7) * 0.35 * swimBlend
      leftFoot.current.rotation.x = tap + paddle
      rightFoot.current.rotation.x = -tap + paddle
    }

    // Head bob + curious glances.
    if (head.current && !reducedMotion) {
      head.current.position.y = 0.52 + Math.sin(s.phase * 2) * 0.012 * walkBlend
      head.current.rotation.y = Math.sin(clock.elapsedTime * 0.9) * 0.3
    }
  })

  return (
    <group ref={root}>
      <group ref={bodyGroup}>
        {/* body — squashed sphere */}
        <mesh castShadow position={[0, 0.26, 0]} scale={[1, 0.85, 1.15]}>
          <sphereGeometry args={[0.24, 14, 10]} />
          <meshStandardMaterial color={BODY} roughness={0.6} flatShading />
        </mesh>
        {/* tail flick — small cone angled up at the back */}
        <mesh castShadow position={[0, 0.32, -0.24]} rotation={[-0.9, 0, 0]}>
          <coneGeometry args={[0.09, 0.2, 6]} />
          <meshStandardMaterial color={BODY} roughness={0.6} flatShading />
        </mesh>
        {/* wings */}
        {[-0.21, 0.21].map((x) => (
          <mesh key={x} position={[x, 0.28, -0.02]} rotation={[0, 0, x < 0 ? 0.35 : -0.35]} scale={[0.4, 0.7, 1]}>
            <sphereGeometry args={[0.12, 8, 6]} />
            <meshStandardMaterial color={BODY} roughness={0.6} flatShading />
          </mesh>
        ))}

        {/* head group — bobs and glances */}
        <group ref={head} position={[0, 0.52, 0.12]}>
          <mesh castShadow>
            <sphereGeometry args={[0.15, 14, 10]} />
            <meshStandardMaterial color={BODY} roughness={0.6} flatShading />
          </mesh>
          {/* beak */}
          <mesh position={[0, -0.02, 0.15]} scale={[1, 0.45, 1.1]}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshStandardMaterial color={BEAK} roughness={0.5} />
          </mesh>
          {/* eyes */}
          {[-0.06, 0.06].map((x) => (
            <mesh key={x} position={[x, 0.045, 0.12]}>
              <sphereGeometry args={[0.02, 6, 6]} />
              <meshStandardMaterial color={DARK} roughness={0.4} />
            </mesh>
          ))}
        </group>
      </group>

      {/* feet — pivots so they can tap while waddling */}
      <group ref={leftFoot} position={[-0.09, 0.07, 0.06]}>
        <mesh castShadow position={[0, -0.03, 0.03]} scale={[1, 0.35, 1.4]}>
          <sphereGeometry args={[0.07, 8, 6]} />
          <meshStandardMaterial color={BEAK} roughness={0.5} />
        </mesh>
      </group>
      <group ref={rightFoot} position={[0.09, 0.07, 0.06]}>
        <mesh castShadow position={[0, -0.03, 0.03]} scale={[1, 0.35, 1.4]}>
          <sphereGeometry args={[0.07, 8, 6]} />
          <meshStandardMaterial color={BEAK} roughness={0.5} />
        </mesh>
      </group>
    </group>
  )
}