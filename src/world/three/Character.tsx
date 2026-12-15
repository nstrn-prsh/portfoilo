/**
 * Character — stylized primitive avatar, scroll-driven.
 *
 * Position/heading are derived every frame from journey.current on the world
 * spline. Walk cycle is procedural (limb swing + body bob) blended by speed,
 * with a subtle idle breathing when stationary. No GLB dependency.
 */

'use client'

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, DoubleSide, Group, MathUtils, Vector3 } from 'three'
import { journey, audioChannel } from '@/store/journey'
import { pathCurve } from '@/world/layout'
import { nameTagAnchor } from './NameTag'

const SKIN = new Color('#f5c9a6')
const HAIR = new Color('#3b2f2f')
// Wonder Woman palette — royal blue bodice, gold trim, crimson skirt & boots.
const BLUE = new Color('#1a3a8f')
const RED = new Color('#c62828')
const GOLD = new Color('#ffc94d')
const SILVER = new Color('#e8eaf0')
const SHOE = new Color('#8d1c1c') // deeper crimson for the boot soles

const tmpPos = new Vector3()
const tmpTangent = new Vector3()

/**
 * Curl cluster layout (body-local coords, head centre ≈ [0, 0.78, 0], r=0.2).
 * Long curly hair = scalp cap + crown ring + two face-framing locks +
 * a cascading mass of curls down the back to mid-back length.
 */
const CURL_RING = [0.15, 0.75, 1.35, 1.95, 2.55, 3.15, 3.75, 4.35, 4.95, 5.55].map(
  (a, i) => ({
    a,
    r: 0.185,
    y: 0.9 + (i % 2) * 0.035,
    s: i % 2 === 0 ? 0.075 : 0.062,
  }),
)
const CURL_TOP = [
  { p: [0, 0.99, -0.02] as const, s: 0.08 },
  { p: [0.09, 0.965, 0.06] as const, s: 0.06 },
  { p: [-0.09, 0.965, 0.06] as const, s: 0.06 },
]
/** Face-framing locks: temples → jaw, slightly in front of the shoulders. */
const CURL_SIDES = [
  { p: [0.17, 0.86, 0.06] as const, s: 0.07 },
  { p: [0.2, 0.74, 0.07] as const, s: 0.065 },
  { p: [0.21, 0.62, 0.06] as const, s: 0.06 },
  { p: [0.2, 0.5, 0.04] as const, s: 0.055 },
  { p: [-0.17, 0.86, 0.06] as const, s: 0.07 },
  { p: [-0.2, 0.74, 0.07] as const, s: 0.065 },
  { p: [-0.21, 0.62, 0.06] as const, s: 0.06 },
  { p: [-0.2, 0.5, 0.04] as const, s: 0.055 },
]
/**
 * Long cascade down the back: rows widen at the crown, taper to the tips.
 * `ph` seeds per-curl sway phase so the mass shimmers instead of pumping.
 */
const CURL_FALL = [
  { p: [0, 0.74, -0.16] as const, s: 0.115, ph: 0.0 },
  { p: [-0.1, 0.7, -0.15] as const, s: 0.09, ph: 1.1 },
  { p: [0.1, 0.7, -0.15] as const, s: 0.09, ph: 2.3 },
  { p: [-0.05, 0.6, -0.17] as const, s: 0.1, ph: 0.6 },
  { p: [0.06, 0.58, -0.18] as const, s: 0.095, ph: 1.8 },
  { p: [0, 0.48, -0.18] as const, s: 0.09, ph: 2.9 },
  { p: [-0.09, 0.5, -0.16] as const, s: 0.08, ph: 0.3 },
  { p: [0.09, 0.5, -0.16] as const, s: 0.08, ph: 1.5 },
  { p: [-0.04, 0.38, -0.17] as const, s: 0.08, ph: 2.1 },
  { p: [0.05, 0.36, -0.18] as const, s: 0.075, ph: 0.9 },
  { p: [0, 0.27, -0.16] as const, s: 0.07, ph: 1.7 },
  { p: [-0.06, 0.28, -0.15] as const, s: 0.06, ph: 2.6 },
  { p: [0.06, 0.26, -0.15] as const, s: 0.06, ph: 0.4 },
  { p: [0, 0.17, -0.14] as const, s: 0.055, ph: 1.2 },
  { p: [-0.03, 0.09, -0.12] as const, s: 0.045, ph: 2.4 },
  { p: [0.03, 0.08, -0.12] as const, s: 0.045, ph: 0.7 },
]
const CURLS = [
  ...CURL_RING.map((c) => ({
    p: [Math.cos(c.a) * c.r, c.y, Math.sin(c.a) * c.r - 0.02] as const,
    s: c.s,
  })),
  ...CURL_TOP,
  ...CURL_SIDES,
]

export function Character({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)
  const fallGroup = useRef<Group>(null)
  const sideLocks = useRef<Group[]>([])
  const umbrella = useRef<Group>(null)

  // Arrow-key movement offset applied on top of the scroll spline.
  const keyOffset = new Vector3()
  const keysPressed = { left: false, right: false, up: false, down: false }

  // Lazily created audio context for the walking soundtrack.
  let audioCtx: AudioContext | null = null

  const state = useRef({ lastT: 0, speed: 0, phase: 0, dir: 1, stepTimer: 0, waving: false, waveTimer: 0 })

  // Arrow-key controls so the visitor can walk Nastaran with the keyboard.
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'arrowleft') keysPressed.left = true
      else if (k === 'arrowright') keysPressed.right = true
      else if (k === 'arrowup') keysPressed.up = true
      else if (k === 'arrowdown') keysPressed.down = true
    }
    const onUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'arrowleft') keysPressed.left = false
      else if (k === 'arrowright') keysPressed.right = false
      else if (k === 'arrowup') keysPressed.up = false
      else if (k === 'arrowdown') keysPressed.down = false
    }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
    }
  }, [])

  /** Tiny synthesised footstep tap — no external audio asset required. */
  function playFootstep() {
    if (typeof window === 'undefined') return
    if (!audioCtx) {
      try {
        audioCtx = new AudioContext()
      } catch {
        return
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
    const t = audioCtx.currentTime
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(130, t)
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.06)
    gain.gain.setValueAtTime(audioChannel.muted ? 0.001 : 0.1 * audioChannel.volume, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09)
    osc.connect(gain)
    gain.connect(audioCtx.destination)
    osc.start(t)
    osc.stop(t + 0.09)
  }

  useFrame((_, delta) => {
    const g = root.current
    if (!g) return

    // Smoothly chase the scroll target.
    const smooth = reducedMotion ? 1 : MathUtils.damp(journey.current, journey.target, 4, delta)
    journey.current = smooth

    const t = MathUtils.clamp(smooth, 0, 1)
    pathCurve.getPointAt(t, tmpPos)
    pathCurve.getTangentAt(t, tmpTangent)

    // Hold an umbrella while passing through Education & Awards (achievements).
    const inRain = t > 0.78 && t < 0.92
    if (umbrella.current) umbrella.current.visible = inRain

    // Movement speed (units/sec along path) drives the walk cycle.
    const dist = tmpPos.distanceTo(g.position)
    const speed = dist / Math.max(delta, 1e-4)
    const s = state.current
    s.speed = MathUtils.lerp(s.speed, speed, 0.15)

    // Arrow-key movement (keyboard overrides the scroll spline while held).
    const move = new Vector3()
    if (keysPressed.left) move.x -= 1
    if (keysPressed.right) move.x += 1
    if (keysPressed.up) move.z -= 1
    if (keysPressed.down) move.z += 1
    const steering = move.lengthSq() > 0
    if (steering) {
      move.normalize().multiplyScalar(4.5 * delta)
      keyOffset.add(move)
      g.rotation.y = Math.atan2(move.x, move.z)
    } else {
      keyOffset.multiplyScalar(1 - Math.min(1, 6 * delta)) // drift back onto the path
    }
    g.position.copy(tmpPos).add(keyOffset)
    // Keep the floating name tag anchored just above her head.
    nameTagAnchor.set(g.position.x, g.position.y + 1.55, g.position.z)

    // Travel direction: forward when scroll increases, backward when it dips.
    const dt = t - s.lastT
    if (dt > 1e-5) s.dir = 1
    else if (dt < -1e-5) s.dir = -1

    // Face travel direction (only when actually moving) — when walking
    // backward she turns around so she faces down the road, never moonwalks.
    if (s.speed > 0.05 && !steering) {
      let heading = Math.atan2(tmpTangent.x, tmpTangent.z)
      if (s.dir < 0) heading += Math.PI
      g.rotation.y = MathUtils.damp(g.rotation.y, heading, 8, delta)
    }

    // Waving animation at contact area (t ≈ 1.0)
    const atContact = t > 0.95
    if (atContact && !s.waving && s.speed < 0.1) {
      s.waving = true
      s.waveTimer = 0
    } else if (!atContact && s.waving) {
      s.waving = false
    }

    // Procedural animation.
    const walkBlend = MathUtils.clamp(s.speed / 3, 0, 1)
    s.phase += delta * (4 + s.speed * 2.2)

    // Waving animation — override walk cycle when at contact area
    if (s.waving) {
      s.waveTimer += delta
      
      // Turn to face camera (roughly forward/back depending on path direction)
      const cameraDir = Math.atan2(
        -tmpTangent.x,  // face away from travel direction
        -tmpTangent.z
      )
      g.rotation.y = MathUtils.damp(g.rotation.y, cameraDir, 6, delta)
      
      // Look up slightly by tilting body back
      if (body.current) {
        body.current.rotation.x = MathUtils.damp(body.current.rotation.x, -0.15, 5, delta)
        body.current.position.y = 0.62 + Math.sin(s.waveTimer * 2) * 0.01
      }
      
      // Right arm waves side to side, raised 180 degrees (straight up)
      if (rightArm.current) {
        rightArm.current.rotation.x = -Math.PI + Math.sin(s.waveTimer * 4) * 0.15
        rightArm.current.rotation.z = 1.7 + Math.sin(s.waveTimer * 6) * 0.25
      }
      // Left arm stays down
      if (leftArm.current) {
        leftArm.current.rotation.x = MathUtils.damp(leftArm.current.rotation.x, 0, 5, delta)
        leftArm.current.rotation.z = 0
      }
      
      // Legs stay still
      if (leftLeg.current) leftLeg.current.rotation.x = 0
      if (rightLeg.current) rightLeg.current.rotation.x = 0
    } else {
      // Normal walk cycle
      // Walking soundtrack — footstep taps whenever Nastaran is moving.
      if (walkBlend > 0.15) {
        const stepRate = 2.2 + s.speed * 1.6
        s.stepTimer += delta
        if (s.stepTimer > 1 / stepRate) {
          playFootstep()
          s.stepTimer = 0
        }
      } else {
        s.stepTimer = 0
      }

      const swing = Math.sin(s.phase) * 0.9 * walkBlend
      const breathe = reducedMotion ? 0 : Math.sin(s.phase * 0.4) * 0.02

      if (leftArm.current && rightArm.current) {
        leftArm.current.rotation.x = swing
        rightArm.current.rotation.x = -swing
        leftArm.current.rotation.z = 0
        rightArm.current.rotation.z = 0
      }
      if (leftLeg.current && rightLeg.current) {
        leftLeg.current.rotation.x = -swing * 0.6
        rightLeg.current.rotation.x = swing * 0.6
      }
      if (body.current) {
        body.current.position.y = 0.62 + Math.abs(Math.sin(s.phase)) * 0.05 * walkBlend + breathe
        body.current.rotation.z = Math.sin(s.phase) * 0.04 * walkBlend
        body.current.rotation.x = MathUtils.damp(body.current.rotation.x, 0, 5, delta)
      }
    }

    // Long-hair motion: gentle per-lock sway, amplified a little while walking.
    if (!reducedMotion) {
      const amp = 0.035 + walkBlend * 0.05
      if (fallGroup.current) {
        fallGroup.current.rotation.x = Math.sin(s.phase * 0.55) * amp
        fallGroup.current.rotation.z = Math.sin(s.phase * 0.4 + 1.3) * amp * 0.6
      }
      sideLocks.current.forEach((lock, i) => {
        if (lock) lock.rotation.x = Math.sin(s.phase * 0.7 + i * 1.7) * amp * 0.8
      })
    }
    s.lastT = t
  })

  return (
    <group ref={root} position={[0, 0, 0]}>
      <group ref={body} position={[0, 0.62, 0]}>
        {/* torso — blue bodice */}
        <mesh castShadow position={[0, 0.28, 0]}>
          <capsuleGeometry args={[0.22, 0.32, 6, 12]} />
          <meshStandardMaterial color={BLUE} roughness={0.7} />
        </mesh>
        {/* gold eagle emblem — flattened diamond on the chest */}
        <mesh position={[0, 0.34, 0.205]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 0.35]}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.4} flatShading />
        </mesh>
        {/* gold belt */}
        <mesh castShadow position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.245, 0.245, 0.07, 12]} />
          <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.45} />
        </mesh>
        {/* crimson skirt — flared, open-ended so legs can swing inside */}
        <mesh castShadow position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.24, 0.42, 0.45, 12, 1, true]} />
          <meshStandardMaterial color={RED} roughness={0.8} flatShading side={DoubleSide} />
        </mesh>
        {/* silver star on the skirt front */}
        <mesh position={[0, 0.02, 0.315]} rotation={[0.28, 0, Math.PI / 4]} scale={[1, 1, 0.3]}>
          <octahedronGeometry args={[0.06, 0]} />
          <meshStandardMaterial color={SILVER} roughness={0.3} metalness={0.5} flatShading />
        </mesh>
        {/* head */}
        <mesh castShadow position={[0, 0.78, 0]}>
          <sphereGeometry args={[0.2, 20, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.7} />
        </mesh>
        {/* eyes — set just under the hairline so they sit on skin, not hair */}
        {[-0.068, 0.068].map((x) => (
          <mesh key={`eye${x}`} position={[x, 0.745, 0.19]}>
            <sphereGeometry args={[0.023, 8, 6]} />
            <meshStandardMaterial color="#3b2f2f" roughness={0.4} />
          </mesh>
        ))}
        {/* hair — curly: cap + ring of curl spheres + back curls */}
        <mesh castShadow position={[0, 0.84, -0.03]}>
          <sphereGeometry args={[0.215, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={HAIR} roughness={0.95} flatShading />
        </mesh>
        {CURLS.map((c, i) => (
          <mesh key={`top-${i}`} castShadow position={[c.p[0], c.p[1], c.p[2]]}>
            <sphereGeometry args={[c.s, 8, 6]} />
            <meshStandardMaterial color={HAIR} roughness={0.95} flatShading />
          </mesh>
        ))}
        {/* face-framing side locks — sway gently */}
        {[0, 1, 2, 3].map((side) => (
          <group
            key={`side-${side}`}
            ref={(el) => {
              if (el) sideLocks.current[side] = el
            }}
            position={[CURL_SIDES[side].p[0], CURL_SIDES[side].p[1], CURL_SIDES[side].p[2]]}
          >
            {CURL_SIDES.slice(side * 4, side * 4 + 4).map((c, j) => (
              <mesh
                key={j}
                castShadow
                position={[c.p[0] - CURL_SIDES[side].p[0], c.p[1] - CURL_SIDES[side].p[1], c.p[2] - CURL_SIDES[side].p[2]]}
              >
                <sphereGeometry args={[c.s, 8, 6]} />
                <meshStandardMaterial color={HAIR} roughness={0.95} flatShading />
              </mesh>
            ))}
          </group>
        ))}
        {/* long cascade down the back — sways as a mass from the nape */}
        <group ref={fallGroup} position={[0, 0.74, -0.15]}>
          {CURL_FALL.map((c, i) => (
            <mesh key={`fall-${i}`} castShadow position={[c.p[0], c.p[1] - 0.74, c.p[2] + 0.15]}>
              <sphereGeometry args={[c.s, 8, 6]} />
              <meshStandardMaterial color={HAIR} roughness={0.95} flatShading />
            </mesh>
          ))}
        </group>

        {/* arms — pivots at shoulders, bare with gold bracelet cuffs */}
        <group ref={leftArm} position={[-0.26, 0.42, 0]}>
          <mesh castShadow position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.06, 0.22, 4, 8]} />
            <meshStandardMaterial color={SKIN} roughness={0.75} />
          </mesh>
          {/* silver bracelets (the "Gauntlets of Submission") */}
          <mesh position={[0, -0.27, 0]}>
            <cylinderGeometry args={[0.068, 0.068, 0.06, 10]} />
            <meshStandardMaterial color={SILVER} roughness={0.25} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color={SKIN} roughness={0.7} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.26, 0.42, 0]}>
          <mesh castShadow position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.06, 0.22, 4, 8]} />
            <meshStandardMaterial color={SKIN} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.27, 0]}>
            <cylinderGeometry args={[0.068, 0.068, 0.06, 10]} />
            <meshStandardMaterial color={SILVER} roughness={0.25} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color={SKIN} roughness={0.7} />
          </mesh>
        </group>
      </group>

      {/* legs — pivots at hips, red Wonder Woman boots */}
      <group ref={leftLeg} position={[-0.1, 0.62, 0]}>
        <mesh castShadow position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.07, 0.26, 4, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.75} />
        </mesh>
        {/* boot shaft */}
        <mesh castShadow position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.078, 0.072, 0.2, 10]} />
          <meshStandardMaterial color={RED} roughness={0.55} />
        </mesh>
        {/* gold cuff */}
        <mesh position={[0, -0.27, 0]}>
          <cylinderGeometry args={[0.084, 0.084, 0.045, 10]} />
          <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh castShadow position={[0, -0.44, 0.04]}>
          <boxGeometry args={[0.12, 0.08, 0.22]} />
          <meshStandardMaterial color={SHOE} roughness={0.6} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.1, 0.62, 0]}>
        <mesh castShadow position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.07, 0.26, 4, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.078, 0.072, 0.2, 10]} />
          <meshStandardMaterial color={RED} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.27, 0]}>
          <cylinderGeometry args={[0.084, 0.084, 0.045, 10]} />
          <meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh castShadow position={[0, -0.44, 0.04]}>
          <boxGeometry args={[0.12, 0.08, 0.22]} />
          <meshStandardMaterial color={SHOE} roughness={0.6} />
        </mesh>
      </group>

      {/* umbrella — Nastaran holds it while walking through Education & Awards */}
      <group ref={umbrella} position={[0, 1.33, 0.1]}>
        <mesh castShadow position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.5, 10]} />
          <meshStandardMaterial color="#6d4c41" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[0, 1.0, 0]}>
          <coneGeometry args={[0.5, 0.3, 16]} />
          <meshStandardMaterial color="#fff176" transparent opacity={0.85} roughness={0.4} />
        </mesh>
      </group>
    </group>
  )
}