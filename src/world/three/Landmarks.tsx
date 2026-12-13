/**
 * Area landmarks — one distinctive NATURAL silhouette per career area:
 * a harbor cove, rolling hills, a grand mountain, an emerald lake with a
 * waterfall, a wildflower meadow, a snowy summit peak and a final lakeside
 * pier. Purely procedural geometry; click targets live here (hotspots open
 * panels — IDs are stable and map to CV content in ContentPanels.tsx).
 */

'use client'

import { useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { CanvasTexture, Group, MathUtils, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three'
import { STOPS } from '@/world/layout'
import { areas } from '@/data/world'
import { useJourneyUI } from '@/store/journey'
import { javadTagAnchor, jaberTagAnchor, maryamTagAnchor } from './NameTag'

/** Floating beacon marking an inspectable object. */
function Beacon({
  color,
  position,
  panelId,
}: {
  color: string
  position: [number, number, number]
  /** When set, the diamond itself opens this panel on click. */
  panelId?: string
}) {
  const ref = useRef<Group>(null)
  const openPanel = useJourneyUI((s) => s.openPanel)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 1.6) * 0.15
    ref.current.rotation.y = clock.elapsedTime * 0.8
  })

  const interactive = panelId
    ? {
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation()
          openPanel(panelId)
        },
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          setHovered(true)
        },
        onPointerOut: () => {
          setHovered(false)
        },
      }
    : undefined

  return (
    <group ref={ref} position={position}>
      <mesh>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.55}
          roughness={0.3}
        />
      </mesh>
      {/* generous invisible hit-area so the diamond is easy to click */}
      {interactive && (
        <mesh {...interactive}>
          <sphereGeometry args={[0.5, 8, 6]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

// ------------------------------------------------------------- nature bits

/** Low-poly pine: trunk + 2–3 stacked cones. */
function Pine({
  position,
  scale = 1,
  color = '#2e7d32',
}: {
  position: [number, number, number]
  scale?: number
  color?: string
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 1, 6]} />
        <meshStandardMaterial color="#6d4c41" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 1.35, 0]}>
        <coneGeometry args={[0.85, 1.5, 7]} />
        <meshStandardMaterial color={color} roughness={0.95} flatShading />
      </mesh>
      <mesh castShadow position={[0, 2.25, 0]}>
        <coneGeometry args={[0.6, 1.2, 7]} />
        <meshStandardMaterial color={color} roughness={0.95} flatShading />
      </mesh>
      <mesh castShadow position={[0, 3, 0]}>
        <coneGeometry args={[0.38, 0.9, 7]} />
        <meshStandardMaterial color={color} roughness={0.95} flatShading />
      </mesh>
    </group>
  )
}

/** Rounded deciduous tree (matches Terrain's style). */
function RoundTree({
  position,
  scale = 1,
}: {
  position: [number, number, number]
  scale?: number
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.14, 0.2, 1.4, 6]} />
        <meshStandardMaterial color="#795548" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 1.9, 0]}>
        <icosahedronGeometry args={[0.95, 0]} />
        <meshStandardMaterial color="#388e3c" roughness={0.95} flatShading />
      </mesh>
    </group>
  )
}

/** Snow-capped rocky peak: rock cone + white tip cone. */
function SnowPeak({
  position,
  radius,
  height,
  rock = '#78909c',
}: {
  position: [number, number, number]
  radius: number
  height: number
  rock?: string
}) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, height / 2, 0]}>
        <coneGeometry args={[radius, height, 7]} />
        <meshStandardMaterial color={rock} roughness={0.95} flatShading />
      </mesh>
      <mesh castShadow position={[0, height * 0.82, 0]}>
        <coneGeometry args={[radius * 0.42, height * 0.4, 7]} />
        <meshStandardMaterial color="#f5f9fc" roughness={0.8} flatShading />
      </mesh>
    </group>
  )
}

/** Soft grassy hill dome. */
function GrassHill({
  position,
  radius,
  height,
  color = '#7cb342',
}: {
  position: [number, number, number]
  radius: number
  height: number
  color?: string
}) {
  return (
    <mesh
      castShadow
      receiveShadow
      position={position}
      scale={[1, height / radius, 1]}
    >
      <sphereGeometry args={[radius, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color={color} roughness={1} flatShading />
    </mesh>
  )
}

/** Boulder. */
function Boulder({
  position,
  scale = 1,
  color = '#90a4ae',
}: {
  position: [number, number, number]
  scale?: number
  color?: string
}) {
  return (
    <mesh castShadow position={position} scale={scale} rotation={[0.3, position[0] * 1.7, 0.2]}>
      <dodecahedronGeometry args={[0.5, 0]} />
      <meshStandardMaterial color={color} roughness={1} flatShading />
    </mesh>
  )
}

/** Flower: stem + colored head. */
function Flower({
  position,
  color,
}: {
  position: [number, number, number]
  color: string
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.28, 5]} />
        <meshStandardMaterial color="#558b2f" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 0.32, 0]}>
        <icosahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial color={color} roughness={0.8} flatShading />
      </mesh>
    </group>
  )
}

// ------------------------------------------------------- Area 1: Welcome

/** Cove: wooden dock, moored boat, reeds and a lookout rock. */
function WelcomeArea() {
  const stop = STOPS[0].stop
  return (
    <group position={[stop.x, stop.y, stop.z]}>
      {/* wooden dock reaching into the water */}
      <mesh receiveShadow position={[0, 0.08, 3]}>
        <boxGeometry args={[3, 0.16, 8]} />
        <meshStandardMaterial color="#c9a06c" roughness={1} />
      </mesh>
      {/* signpost */}
      <group position={[2.2, 0, 0.5]}>
        <mesh castShadow position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 2.2, 6]} />
          <meshStandardMaterial color="#8d6e63" />
        </mesh>
        <mesh castShadow position={[0.5, 1.9, 0]} rotation={[0, 0, -0.06]}>
          <boxGeometry args={[1.6, 0.42, 0.08]} />
          <meshStandardMaterial color="#ff8a65" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[-0.42, 1.4, 0]} rotation={[0, 0, 0.05]}>
          <boxGeometry args={[1.3, 0.38, 0.08]} />
          <meshStandardMaterial color="#4fc3f7" roughness={0.8} />
        </mesh>
      </group>
      {/* moored boat */}
      <Boat position={[-4, -0.35, 5]} />
      {/* reeds near the dock */}
      {([
        [1.8, 6.2],
        [2.1, 5.6],
        [-1.9, 6.6],
        [-2.2, 6],
      ] as const).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.45, z]}>
          <coneGeometry args={[0.05, 0.9, 4]} />
          <meshStandardMaterial color="#7cb342" roughness={1} flatShading />
        </mesh>
      ))}
      {/* lookout rock with a small pine */}
      <Boulder position={[4.5, 0.3, 1]} scale={1.6} />
      <Pine position={[4.5, 0.7, 1]} scale={0.8} />
    </group>
  )
}

function Boat({ position }: { position: [number, number, number] }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 1.1) * 0.08
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.05
  })
  return (
    <group ref={ref} position={position} rotation={[0, 0.7, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.6, 0.4, 0.7]} />
        <meshStandardMaterial color="#8d6e63" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.4, 6]} />
        <meshStandardMaterial color="#5d4037" />
      </mesh>
      <mesh position={[0.28, 1, 0]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#fffde7" side={2} />
      </mesh>
    </group>
  )
}

/**
 * SailingShip — a little low-poly sailboat bobbing on the ocean near the
 * Rolling Hills. Gentle swell motion and a lazy yaw sway; anchored.
 */
function SailingShip({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const root = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (!root.current) return
    const t = clock.elapsedTime
    // ride the swell: bob, roll and sway
    root.current.position.y = Math.sin(t * 0.85) * 0.06
    root.current.rotation.z = Math.sin(t * 0.65) * 0.035
    root.current.rotation.x = Math.sin(t * 0.5 + 1.2) * 0.025
    root.current.rotation.y = Math.sin(t * 0.18) * 0.09
  })

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <group ref={root}>
        {/* hull */}
        <mesh castShadow position={[0, 0.12, 0]}>
          <boxGeometry args={[0.85, 0.42, 2.1]} />
          <meshStandardMaterial color="#8d6e63" roughness={1} flatShading />
        </mesh>
        {/* pointed bow */}
        <mesh castShadow position={[0, 0.16, 1.15]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.36, 0.7, 4]} />
          <meshStandardMaterial color="#8d6e63" roughness={1} flatShading />
        </mesh>
        {/* deck rim */}
        <mesh castShadow position={[0, 0.36, 0.1]}>
          <boxGeometry args={[0.95, 0.09, 2.0]} />
          <meshStandardMaterial color="#a1887f" roughness={1} />
        </mesh>
        {/* mast */}
        <mesh castShadow position={[0, 1.2, 0.1]}>
          <cylinderGeometry args={[0.045, 0.06, 1.7, 6]} />
          <meshStandardMaterial color="#6d4c41" roughness={1} />
        </mesh>
        {/* main sail */}
        <mesh position={[0, 1.34, 0.16]} rotation={[0, 0.1, 0]}>
          <planeGeometry args={[0.95, 0.95]} />
          <meshStandardMaterial color="#fdf6ec" roughness={0.9} side={2} />
        </mesh>
        {/* fore staysail */}
        <mesh position={[0, 0.98, 0.72]} rotation={[0, 0.22, 0]}>
          <planeGeometry args={[0.5, 0.55]} />
          <meshStandardMaterial color="#f5efdf" roughness={0.9} side={2} />
        </mesh>
        {/* boom */}
        <mesh castShadow position={[0, 0.86, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.0, 5]} />
          <meshStandardMaterial color="#6d4c41" roughness={1} />
        </mesh>
        {/* red pennant at the masthead */}
        <mesh position={[0.1, 2.06, 0.1]} rotation={[0, 0.4, 0]}>
          <boxGeometry args={[0.22, 0.07, 0.02]} />
          <meshStandardMaterial color="#e53935" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

// ----------------------------------------------------------- Area 2: Skills

/** Rolling hills, one per skill group — click a hill to open its panel. */
function SkillsArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
  const stop = STOPS[1].stop

  const hills = [
    { dx: -4, dz: -2, r: 1.5, h: 1.1, color: '#ff8a65', id: 'skills-core' },
    { dx: -1.6, dz: -4.2, r: 1.7, h: 1.3, color: '#4fc3f7', id: 'skills-frontend' },
    { dx: 1.6, dz: -4.2, r: 1.7, h: 1.3, color: '#aed581', id: 'skills-architecture' },
    { dx: 4, dz: -2, r: 1.5, h: 1.1, color: '#ffd54f', id: 'skills-testing' },
    { dx: 0, dz: -0.4, r: 1.9, h: 1.5, color: '#ba68c8', id: 'skills-other' },
  ]

  return (
    <group position={[stop.x, stop.y, stop.z]}>
      {hills.map((hill) => (
        <group
          key={hill.id}
          position={[hill.dx, 0, hill.dz]}
          onClick={(e) => {
            e.stopPropagation()
            openPanel(hill.id)
          }}
        >
          {/* clickable grassy hill tinted with the group's color */}
          <mesh castShadow receiveShadow position={[0, 0, 0]} scale={[1, hill.h / hill.r, 1]}>
            <sphereGeometry args={[hill.r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={hill.color} roughness={1} flatShading />
          </mesh>
          {/* a little pine on top as the crown */}
          <Pine position={[0, hill.h - 0.15, 0]} scale={0.45} color="#2e7d32" />
          <Beacon color={hill.color} position={[0, hill.h + 1.1, 0]} panelId={hill.id} />
        </group>
      ))}
      {/* a few companion hills + trees for a rolling landscape */}
      <GrassHill position={[-6.5, 0, -4.5]} radius={2.2} height={1} color="#8bc34a" />
      <GrassHill position={[6.5, 0, -4]} radius={2} height={0.9} color="#9ccc65" />
      <RoundTree position={[-5.5, 0, 0.5]} scale={0.9} />
      <RoundTree position={[5.8, 0, 0.8]} scale={0.8} />
      <Boulder position={[-2.8, 0.2, 1.6]} scale={0.8} />
      {/* a little sailboat anchored in the strait N of the hills (world 8,-26) */}
      <SailingShip position={[-10, 0, -12]} rotation={-0.6} />
    </group>
  )
}

// ------------------------------------------------------------- Area: TATA

/**
 * Javad — a developer working at his computer in the TATA field. Hair, eyes
 * and eyeglasses; he leans into the keyboard with an endless typing motion
 * and a small breathing bob. Purely procedural.
 */
function Javad({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const root = useRef<Group>(null)
  const bodyGroup = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (!root.current) return
    const t = clock.elapsedTime

    // Endless typing: alternating hand taps over the keyboard.
    if (leftArm.current) leftArm.current.rotation.x = -1.05 + Math.sin(t * 9) * 0.12
    if (rightArm.current) rightArm.current.rotation.x = -1.05 + Math.sin(t * 9 + Math.PI) * 0.12

    // Leans into the work, breathes quietly.
    if (bodyGroup.current) {
      bodyGroup.current.rotation.x = 0.1
      bodyGroup.current.position.y = Math.sin(t * 1.8) * 0.008
    }

    // Floating name tag above his head (world space).
    root.current.getWorldPosition(javadTagAnchor)
    javadTagAnchor.y += 1.62
  })

  return (
    <group ref={root} position={position} rotation={[0, rotation, 0]} scale={1.2}>
      <group ref={bodyGroup}>
        {/* torso — teal tee */}
        <mesh castShadow position={[0, 0.62, 0]}>
          <capsuleGeometry args={[0.13, 0.22, 6, 10]} />
          <meshStandardMaterial color="#26a69a" roughness={0.85} flatShading />
        </mesh>
        {/* head */}
        <mesh castShadow position={[0, 0.95, 0]}>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshStandardMaterial color="#f5c9a6" roughness={0.75} />
        </mesh>
        {/* hair — short dark crop */}
        <mesh castShadow position={[0, 0.965, -0.012]}>
          <sphereGeometry args={[0.158, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#3b2f2f" roughness={0.95} flatShading />
        </mesh>
        {/* eyes */}
        {[-0.055, 0.055].map((x) => (
          <mesh key={x} position={[x, 0.965, 0.135]}>
            <sphereGeometry args={[0.016, 6, 6]} />
            <meshStandardMaterial color="#3b2f2f" roughness={0.4} />
          </mesh>
        ))}
        {/* eyeglasses — two round lenses, bridge and temples */}
        {[-0.055, 0.055].map((x) => (
          <mesh key={`lens-${x}`} position={[x, 0.965, 0.148]}>
            <torusGeometry args={[0.042, 0.007, 6, 16]} />
            <meshStandardMaterial color="#263238" roughness={0.35} metalness={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 0.972, 0.148]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.006, 0.006, 0.045, 6]} />
          <meshStandardMaterial color="#263238" roughness={0.35} metalness={0.55} />
        </mesh>
        {[-0.095, 0.095].map((x) => (
          <mesh
            key={`temple-${x}`}
            position={[x, 0.975, 0.105]}
            rotation={[0, x < 0 ? 0.5 : -0.5, 0]}
          >
            <boxGeometry args={[0.006, 0.006, 0.11]} />
            <meshStandardMaterial color="#263238" roughness={0.35} metalness={0.55} />
          </mesh>
        ))}
        {/* arms — pivots at shoulders, hands on the keyboard */}
        <group ref={leftArm} position={[-0.17, 0.76, 0]}>
          <mesh castShadow position={[0, -0.12, 0]}>
            <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
            <meshStandardMaterial color="#26a69a" roughness={0.85} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.17, 0.76, 0]}>
          <mesh castShadow position={[0, -0.12, 0]}>
            <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
            <meshStandardMaterial color="#26a69a" roughness={0.85} />
          </mesh>
        </group>
      </group>
      {/* legs — pivots at hips, dark trousers, planted while working */}
      <group position={[-0.08, 0.48, 0]}>
        <mesh castShadow position={[0, -0.24, 0]}>
          <capsuleGeometry args={[0.06, 0.36, 4, 8]} />
          <meshStandardMaterial color="#37474f" roughness={0.9} />
        </mesh>
      </group>
      <group position={[0.08, 0.48, 0]}>
        <mesh castShadow position={[0, -0.24, 0]}>
          <capsuleGeometry args={[0.06, 0.36, 4, 8]} />
          <meshStandardMaterial color="#37474f" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Jaber — a tall, bald colleague with round glasses, smoking a cigarette
 * beside Javad. Slow drifting smoke puffs, ember glow and a lazy idle sway.
 */
const PUFF_COUNT = 4

function Jaber({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const root = useRef<Group>(null)
  const bodyGroup = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const puffs = useRef<(Mesh | null)[]>([])

  useFrame(({ clock }) => {
    if (!root.current) return
    const t = clock.elapsedTime

    // Lazy idle sway + cigarette raised near the mouth.
    if (bodyGroup.current) {
      bodyGroup.current.rotation.z = Math.sin(t * 1.2) * 0.02
      bodyGroup.current.position.y = Math.sin(t * 1.6) * 0.006
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = -2.05 + Math.sin(t * 1.6) * 0.06
    }

    // Smoke: puffs rise from the ember, drift sideways, grow and fade.
    puffs.current.forEach((puff, i) => {
      if (!puff) return
      const cycle = (t * 0.4 + i / PUFF_COUNT) % 1
      puff.position.y = 1.42 + cycle * 0.85
      puff.position.x = Math.sin(t * 1.3 + i * 1.9) * 0.06 + cycle * 0.12
      const s = 0.5 + cycle * 1.7
      puff.scale.set(s, s, s)
      const mat = puff.material as MeshStandardMaterial
      mat.opacity = Math.min(cycle * 6, 1) * (1 - cycle) * 0.4
    })

    // Floating name tag above his head (world space).
    root.current.getWorldPosition(jaberTagAnchor)
    jaberTagAnchor.y += 1.66
  })

  return (
    <group ref={root} position={position} rotation={[0, rotation, 0]}>
      <group ref={bodyGroup}>
        {/* torso — charcoal shirt */}
        <mesh castShadow position={[0, 0.85, 0]}>
          <capsuleGeometry args={[0.14, 0.3, 6, 10]} />
          <meshStandardMaterial color="#455a64" roughness={0.9} flatShading />
        </mesh>
        {/* head — bald, catches the light */}
        <mesh castShadow position={[0, 1.27, 0]}>
          <sphereGeometry args={[0.15, 14, 12]} />
          <meshStandardMaterial color="#f5c9a6" roughness={0.55} />
        </mesh>
        {/* eyes */}
        {[-0.055, 0.055].map((x) => (
          <mesh key={x} position={[x, 1.285, 0.135]}>
            <sphereGeometry args={[0.016, 6, 6]} />
            <meshStandardMaterial color="#3b2f2f" roughness={0.4} />
          </mesh>
        ))}
        {/* eyeglasses — round lenses, bridge, temples */}
        {[-0.055, 0.055].map((x) => (
          <mesh key={`lens-${x}`} position={[x, 1.285, 0.148]}>
            <torusGeometry args={[0.042, 0.007, 6, 16]} />
            <meshStandardMaterial color="#263238" roughness={0.35} metalness={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 1.292, 0.148]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.006, 0.006, 0.045, 6]} />
          <meshStandardMaterial color="#263238" roughness={0.35} metalness={0.55} />
        </mesh>
        {[-0.095, 0.095].map((x) => (
          <mesh
            key={`temple-${x}`}
            position={[x, 1.295, 0.105]}
            rotation={[0, x < 0 ? 0.5 : -0.5, 0]}
          >
            <boxGeometry args={[0.006, 0.006, 0.11]} />
            <meshStandardMaterial color="#263238" roughness={0.35} metalness={0.55} />
          </mesh>
        ))}
        {/* cigarette between the lips + glowing ember */}
        <group position={[0.035, 1.235, 0.15]} rotation={[1.35, 0, -0.15]}>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.09, 6]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <sphereGeometry args={[0.013, 6, 6]} />
            <meshStandardMaterial color="#ff7043" emissive="#ff5722" emissiveIntensity={1.4} />
          </mesh>
        </group>
        {/* smoke puffs rising from the ember */}
        {Array.from({ length: PUFF_COUNT }, (_, i) => (
          <mesh
            key={i}
            ref={(el) => {
              if (el) puffs.current[i] = el
            }}
            position={[0, 1.45, 0.22]}
          >
            <sphereGeometry args={[0.04, 8, 6]} />
            <meshStandardMaterial
              color="#eceff1"
              transparent
              opacity={0}
              depthWrite={false}
              roughness={1}
            />
          </mesh>
        ))}
        {/* arms — left relaxed, right holding the cigarette up */}
        <group position={[-0.18, 1.02, 0]}>
          <mesh castShadow position={[0, -0.13, 0]}>
            <capsuleGeometry args={[0.05, 0.18, 4, 8]} />
            <meshStandardMaterial color="#455a64" roughness={0.9} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.18, 1.02, 0]}>
          <mesh castShadow position={[0, -0.13, 0]}>
            <capsuleGeometry args={[0.05, 0.18, 4, 8]} />
            <meshStandardMaterial color="#455a64" roughness={0.9} />
          </mesh>
        </group>
      </group>
      {/* long legs — pivots at hips, dark trousers */}
      <group position={[-0.085, 0.6, 0]}>
        <mesh castShadow position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.065, 0.42, 4, 8]} />
          <meshStandardMaterial color="#37474f" roughness={0.9} />
        </mesh>
      </group>
      <group position={[0.085, 0.6, 0]}>
        <mesh castShadow position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.065, 0.42, 4, 8]} />
          <meshStandardMaterial color="#37474f" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Maryam — a girl in a pink shirt jumping for joy in the TATA field.
 * Parabolic hops with tucked legs, raised arms, bouncing pigtails and a
 * landing squash. Purely procedural.
 */
function Maryam({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const root = useRef<Group>(null)
  const bodyGroup = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)
  const pigtails = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (!root.current) return
    const t = clock.elapsedTime
    const hop = Math.max(0, Math.sin(t * 2.4)) // 0 = grounded, 1 = apex
    root.current.position.y = hop * 0.75

    // arms fling up mid-air, legs tuck
    if (leftArm.current) leftArm.current.rotation.x = -hop * 2.4
    if (rightArm.current) rightArm.current.rotation.x = -hop * 2.4
    if (leftLeg.current) leftLeg.current.rotation.x = -hop * 0.7
    if (rightLeg.current) rightLeg.current.rotation.x = -hop * 0.7
    // pigtails kick on the hop
    if (pigtails.current) pigtails.current.rotation.x = -hop * 0.35
    // squash on landing, stretch at apex
    if (bodyGroup.current) {
      const sy = MathUtils.lerp(bodyGroup.current.scale.y, hop > 0.08 ? 1.05 : 0.88, 0.35)
      const sx = MathUtils.lerp(bodyGroup.current.scale.x, hop > 0.08 ? 0.97 : 1.05, 0.35)
      bodyGroup.current.scale.set(sx, sy, sx)
    }

    // Floating name tag above her head (world space, includes the hop).
    root.current.getWorldPosition(maryamTagAnchor)
    maryamTagAnchor.y += 1.5
  })

  return (
    <group ref={root} position={position} rotation={[0, rotation, 0]} scale={1.05}>
      <group ref={bodyGroup}>
        {/* torso — pink long-sleeve top */}
        <mesh castShadow position={[0, 0.6, 0]}>
          <capsuleGeometry args={[0.115, 0.2, 6, 10]} />
          <meshStandardMaterial color="#f06292" roughness={0.85} flatShading />
        </mesh>
        {/* head */}
        <mesh castShadow position={[0, 0.92, 0]}>
          <sphereGeometry args={[0.145, 12, 10]} />
          <meshStandardMaterial color="#f5c9a6" roughness={0.75} />
        </mesh>
        {/* hair — dark crop with a fringe */}
        <mesh castShadow position={[0, 0.935, -0.012]}>
          <sphereGeometry args={[0.152, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#4e342e" roughness={0.95} flatShading />
        </mesh>
        {/* bouncing pigtails */}
        <group ref={pigtails} position={[0, 0.98, -0.04]}>
          {[-0.18, 0.18].map((x) => (
            <mesh key={x} castShadow position={[x, -0.02, 0]}>
              <sphereGeometry args={[0.065, 8, 6]} />
              <meshStandardMaterial color="#4e342e" roughness={0.95} flatShading />
            </mesh>
          ))}
        </group>
        {/* eyes */}
        {[-0.05, 0.05].map((x) => (
          <mesh key={x} position={[x, 0.93, 0.13]}>
            <sphereGeometry args={[0.015, 6, 6]} />
            <meshStandardMaterial color="#3b2f2f" roughness={0.4} />
          </mesh>
        ))}
        {/* arms — pivots at shoulders, long pink sleeves */}
        <group ref={leftArm} position={[-0.16, 0.73, 0]}>
          <mesh castShadow position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.15, 4, 8]} />
            <meshStandardMaterial color="#f06292" roughness={0.85} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.16, 0.73, 0]}>
          <mesh castShadow position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.15, 4, 8]} />
            <meshStandardMaterial color="#f06292" roughness={0.85} />
          </mesh>
        </group>
      </group>
      {/* legs — pivots at hips, long denim pants with little shoes */}
      <group ref={leftLeg} position={[-0.07, 0.46, 0]}>
        <mesh castShadow position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
          <meshStandardMaterial color="#5c6bc0" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, -0.43, 0.03]}>
          <boxGeometry args={[0.09, 0.06, 0.16]} />
          <meshStandardMaterial color="#37474f" roughness={0.7} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.07, 0.46, 0]}>
        <mesh castShadow position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
          <meshStandardMaterial color="#5c6bc0" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, -0.43, 0.03]}>
          <boxGeometry args={[0.09, 0.06, 0.16]} />
          <meshStandardMaterial color="#37474f" roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Parachutist — a boy parachuting onto the Emerald Lake shore in the
 * Avihang field. He descends under a billowing canopy with a lazy sway,
 * lands (the canopy deflates beside him), then is winched back up to
 * jump again — forever. Purely procedural.
 */
const CHUTE_CYCLE = 13
const CHUTE_DESCEND_END = 9
const CHUTE_LANDED_END = 10.8

function Parachutist({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const root = useRef<Group>(null)
  const boy = useRef<Group>(null)
  const canopy = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)

  // suspension-line rig: riser point above the head → canopy rim
  const RISER = 1.15
  const RIM = 2.0
  const RIM_R = 0.8
  const lineAngle = Math.atan2(RIM_R, RIM - RISER)
  const lineLen = Math.hypot(RIM_R, RIM - RISER)
  const lineMidY = (RISER + RIM) / 2

  useFrame(({ clock }) => {
    if (!root.current || !boy.current || !canopy.current) return
    const t = clock.elapsedTime
    const c = t % CHUTE_CYCLE

    // vertical loop: descend → landed (canopy deflates) → winched back up
    let y: number
    if (c < CHUTE_DESCEND_END) {
      const p = c / CHUTE_DESCEND_END
      y = 0.02 + 6.6 * Math.pow(1 - p, 1.35) // ease-out for a gentle touchdown
      canopy.current.scale.y = 1
      canopy.current.rotation.z = 0
    } else if (c < CHUTE_LANDED_END) {
      y = 0.02
      const k = Math.min(1, (c - CHUTE_DESCEND_END) / 0.6)
      canopy.current.scale.y = 1 - k * 0.85
      canopy.current.rotation.z = k * 1.1
    } else {
      const p = (c - CHUTE_LANDED_END) / (CHUTE_CYCLE - CHUTE_LANDED_END)
      y = 0.02 + 6.6 * p
      const k = Math.min(1, p * 4)
      canopy.current.scale.y = 0.15 + k * 0.85
      canopy.current.rotation.z = (1 - k) * 1.1
    }
    root.current.position.y = y

    // sway while airborne, steady once planted
    const airborne = y > 0.3
    root.current.position.x = airborne ? Math.sin(t * 0.7) * 0.45 : 0
    root.current.position.z = airborne ? Math.cos(t * 0.55) * 0.3 : 0
    root.current.rotation.z = airborne ? Math.sin(t * 0.7 + 0.6) * 0.07 : 0
    root.current.rotation.x = airborne ? Math.cos(t * 0.55) * 0.05 : 0

    // arms grip the risers in the air, relax on the ground
    const grip = airborne ? 1 : 0
    if (leftArm.current) leftArm.current.rotation.x = -0.3 - grip * 2.3
    if (rightArm.current) rightArm.current.rotation.x = -0.3 - grip * 2.3
    // legs dangle and swing, then plant
    const dangle = airborne ? 0.22 : 0
    if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(t * 2.1) * dangle + dangle * 0.5
    if (rightLeg.current) rightLeg.current.rotation.x = Math.sin(t * 2.1 + 1.2) * dangle + dangle * 0.5

    // landing squash
    if (boy.current) {
      const landing = c > CHUTE_DESCEND_END && c < CHUTE_DESCEND_END + 0.5
      boy.current.scale.y += ((landing ? 0.85 : 1) - boy.current.scale.y) * 0.3
    }
  })

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <group ref={root}>
        {/* the boy */}
        <group ref={boy}>
          {/* torso — blue tee */}
          <mesh castShadow position={[0, 0.52, 0]}>
            <capsuleGeometry args={[0.11, 0.2, 6, 10]} />
            <meshStandardMaterial color="#42a5f5" roughness={0.85} flatShading />
          </mesh>
          {/* head */}
          <mesh castShadow position={[0, 0.82, 0]}>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color="#f5c9a6" roughness={0.75} />
          </mesh>
          {/* hair — dark crop */}
          <mesh castShadow position={[0, 0.835, -0.012]}>
            <sphereGeometry args={[0.147, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color="#263238" roughness={0.95} flatShading />
          </mesh>
          {/* eyes */}
          {[-0.048, 0.048].map((x) => (
            <mesh key={x} position={[x, 0.83, 0.126]}>
              <sphereGeometry args={[0.014, 6, 6]} />
              <meshStandardMaterial color="#3b2f2f" roughness={0.4} />
            </mesh>
          ))}
          {/* arms — raised to the risers, relaxed on the ground */}
          <group ref={leftArm} position={[-0.145, 0.66, 0]}>
            <mesh castShadow position={[0, -0.1, 0]}>
              <capsuleGeometry args={[0.038, 0.14, 4, 8]} />
              <meshStandardMaterial color="#f5c9a6" roughness={0.8} />
            </mesh>
          </group>
          <group ref={rightArm} position={[0.145, 0.66, 0]}>
            <mesh castShadow position={[0, -0.1, 0]}>
              <capsuleGeometry args={[0.038, 0.14, 4, 8]} />
              <meshStandardMaterial color="#f5c9a6" roughness={0.8} />
            </mesh>
          </group>
          {/* legs — dangling then planted */}
          <group ref={leftLeg} position={[-0.065, 0.34, 0]}>
            <mesh castShadow position={[0, -0.17, 0]}>
              <capsuleGeometry args={[0.05, 0.26, 4, 8]} />
              <meshStandardMaterial color="#546e7a" roughness={0.9} />
            </mesh>
          </group>
          <group ref={rightLeg} position={[0.065, 0.34, 0]}>
            <mesh castShadow position={[0, -0.17, 0]}>
              <capsuleGeometry args={[0.05, 0.26, 4, 8]} />
              <meshStandardMaterial color="#546e7a" roughness={0.9} />
            </mesh>
          </group>
        </group>

        {/* suspension lines — riser point above the head to the canopy rim */}
        {(
          [
            [RIM_R / 2, 0, -lineAngle],
            [-RIM_R / 2, 0, lineAngle],
          ] as const
        ).map(([x, z, rz]) => (
          <mesh key={`x${x}`} position={[x, lineMidY, z]} rotation={[0, 0, rz]}>
            <cylinderGeometry args={[0.012, 0.012, lineLen, 5]} />
            <meshStandardMaterial color="#eceff1" roughness={0.6} />
          </mesh>
        ))}
        {(
          [
            [RIM_R / 2, lineAngle],
            [-RIM_R / 2, -lineAngle],
          ] as const
        ).map(([z, rx]) => (
          <mesh key={`z${z}`} position={[0, lineMidY, z]} rotation={[rx, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, lineLen, 5]} />
            <meshStandardMaterial color="#eceff1" roughness={0.6} />
          </mesh>
        ))}

        {/* the canopy — a coral dome with a rim */}
        <group ref={canopy} position={[0, RIM, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.85, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#ff7043" roughness={0.85} flatShading side={2} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.85, 0.025, 6, 20]} />
            <meshStandardMaterial color="#e64a19" roughness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/** Desk with a computer system, placed in front of Javad. */
function ComputerDesk({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* desk top */}
      <mesh castShadow receiveShadow position={[0, 0.62, 0]}>
        <boxGeometry args={[1.5, 0.06, 0.75]} />
        <meshStandardMaterial color="#8d6e63" roughness={0.9} flatShading />
      </mesh>
      {/* desk legs */}
      {[
        [-0.65, 0.3],
        [0.65, 0.3],
        [-0.65, -0.3],
        [0.65, -0.3],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} castShadow position={[x, 0.3, z]}>
          <boxGeometry args={[0.07, 0.6, 0.07]} />
          <meshStandardMaterial color="#6d4c41" roughness={1} />
        </mesh>
      ))}
      {/* monitor stand + screen */}
      <mesh castShadow position={[0, 0.68, -0.1]}>
        <cylinderGeometry args={[0.05, 0.09, 0.08, 8]} />
        <meshStandardMaterial color="#37474f" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 0.82, -0.12]}>
        <boxGeometry args={[0.05, 0.3, 0.05]} />
        <meshStandardMaterial color="#37474f" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 1.06, -0.12]}>
        <boxGeometry args={[0.72, 0.44, 0.045]} />
        <meshStandardMaterial color="#263238" roughness={0.5} />
      </mesh>
      {/* glowing screen face (slightly in front of the shell) */}
      <mesh position={[0, 1.06, -0.094]}>
        <planeGeometry args={[0.64, 0.36]} />
        <meshStandardMaterial
          color="#4dd0e1"
          emissive="#4dd0e1"
          emissiveIntensity={0.75}
          roughness={0.3}
        />
      </mesh>
      {/* keyboard + mouse on the desk */}
      <mesh castShadow position={[0, 0.66, 0.14]} rotation={[0.04, 0, 0]}>
        <boxGeometry args={[0.42, 0.025, 0.15]} />
        <meshStandardMaterial color="#455a64" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0.3, 0.665, 0.14]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshStandardMaterial color="#455a64" roughness={0.5} />
      </mesh>
      {/* PC tower under the desk */}
      <mesh castShadow position={[0.5, 0.24, -0.12]}>
        <boxGeometry args={[0.2, 0.48, 0.42]} />
        <meshStandardMaterial color="#546e7a" roughness={0.7} flatShading />
      </mesh>
    </group>
  )
}

/** The Grand Mountain — five rocky peaks, one per project. */
function TataArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
  const stop = (STOPS.find((s) => s.id === 'tata') ?? STOPS[3]).stop

  const peaks = [
    { dx: -4.5, dz: -3, r: 2.4, h: 6.5, color: '#7986cb', id: 'tata-baharestan' },
    { dx: -1.2, dz: -4.5, r: 2.9, h: 9, color: '#5c6bc0', id: 'tata-porsan' },
    { dx: 2.2, dz: -3.4, r: 2.2, h: 5.5, color: '#8c9eff', id: 'tata-portal' },
    { dx: 4.8, dz: -1, r: 1.9, h: 4.2, color: '#9fa8da', id: 'tata-design-system' },
    { dx: -5.2, dz: 1.2, r: 1.9, h: 4.6, color: '#7986cb', id: 'tata-negarestan' },
  ]

  return (
    <group position={[stop.x, stop.y, stop.z]}>
      {/* rocky plateau base */}
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[7.5, 24]} />
        <meshStandardMaterial color="#a1887f" roughness={1} />
      </mesh>
      {peaks.map((p) => (
        <group
          key={p.id}
          position={[p.dx, 0, p.dz]}
          onClick={(e) => {
            e.stopPropagation()
            openPanel(p.id)
          }}
        >
          {/* clickable mountain — tinted slate-indigo, snow cap on top */}
          <mesh castShadow position={[0, p.h / 2, 0]}>
            <coneGeometry args={[p.r, p.h, 7]} />
            <meshStandardMaterial color={p.color} roughness={0.95} flatShading />
          </mesh>
          <mesh castShadow position={[0, p.h * 0.82, 0]}>
            <coneGeometry args={[p.r * 0.4, p.h * 0.38, 7]} />
            <meshStandardMaterial color="#f5f9fc" roughness={0.8} flatShading />
          </mesh>
          <Beacon color="#ffd54f" position={[0, p.h + 0.7, 0]} panelId={p.id} />
        </group>
      ))}
      {/* pines hugging the mountain base */}
      <Pine position={[-6, 0, -0.5]} scale={0.9} />
      <Pine position={[5.5, 0, 1.5]} scale={0.75} />
      <Pine position={[0.5, 0, 1.8]} scale={0.6} color="#33691e" />
      <Boulder position={[-2.5, 0.25, 0.8]} scale={1.1} />
      <Boulder position={[3, 0.2, -0.5]} scale={0.8} />
      {/* the team: Javad working at his desk, Jaber on a smoke break beside him.
          Right at the tree line by the boardwalk (clear of all scattered palms). */}
      {/* the team on the left side of the road, in the middle of the plateau:
          Javad at his desk, Jaber on a smoke break, Maryam jumping beside them. */}
      <ComputerDesk position={[-2.2, 0, 2.3]} rotation={-2.1} />
      <Javad position={[-2.85, 0, 2.51]} rotation={1.05} />
      <Jaber position={[-0.9, 0, 3.2]} rotation={0.4} />
      <Maryam position={[-4, 0, 3.6]} rotation={0.35} />
    </group>
  )
}

// --------------------------------------------------------- Area: Avihang

/** Emerald Lake with a waterfall cliff, lotus pads and a stone jetty. */
function AvihangArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
  const stop = (STOPS.find((s) => s.id === 'avihang') ?? STOPS[2]).stop

  const lakeSpots = [
    { dx: -4, dz: -2.5, r: 1.5, color: '#4db6ac', id: 'avi-eprescription' },
    { dx: 0.5, dz: -4, r: 1.7, color: '#26a69a', id: 'avi-panels' },
    { dx: 4.5, dz: -2, r: 1.3, color: '#80cbc4', id: 'avi-prepayment' },
    { dx: -2, dz: 1.5, r: 1.2, color: '#b2dfdb', id: 'avi-task' },
    { dx: 3, dz: 1.8, r: 1.1, color: '#e0f2f1', id: 'avi-ui-library' },
  ]

  return (
    <group position={[stop.x, stop.y, stop.z]}>
      {/* the lake itself — a wide flat pool with a lighter rim */}
      <mesh receiveShadow position={[0, 0.03, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.5, 28]} />
        <meshStandardMaterial color="#4dd0e1" roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.5, 7.2, 28]} />
        <meshStandardMaterial color="#80deea" roughness={0.4} />
      </mesh>

      {/* clickable lily-pad islets floating on the lake */}
      {lakeSpots.map((l) => (
        <group
          key={l.id}
          position={[l.dx, 0, l.dz]}
          onClick={(e) => {
            e.stopPropagation()
            openPanel(l.id)
          }}
        >
          <mesh receiveShadow position={[0, 0.1, 0]}>
            <cylinderGeometry args={[l.r, l.r * 1.05, 0.14, 9]} />
            <meshStandardMaterial color={l.color} roughness={0.9} flatShading />
          </mesh>
          {/* a reed or two on each islet */}
          <mesh position={[l.r * 0.4, 0.55, 0]}>
            <coneGeometry args={[0.06, 0.8, 4]} />
            <meshStandardMaterial color="#558b2f" roughness={1} flatShading />
          </mesh>
          <Beacon color="#4dd0e1" position={[0, 1.5, 0]} panelId={l.id} />
        </group>
      ))}

      {/* waterfall cliff behind the lake */}
      <group position={[0, 0, -7]}>
        <mesh castShadow position={[0, 2, 0]}>
          <boxGeometry args={[5, 4, 2]} />
          <meshStandardMaterial color="#78909c" roughness={1} flatShading />
        </mesh>
        <mesh position={[0, 1.9, 1.05]}>
          <planeGeometry args={[1.6, 3.6]} />
          <meshStandardMaterial
            color="#e0f7fa"
            transparent
            opacity={0.85}
            roughness={0.2}
            side={2}
          />
        </mesh>
        {/* foam pool at the base */}
        <mesh position={[0, 0.06, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.3, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} transparent opacity={0.7} />
        </mesh>
        <Pine position={[-2.8, 0, 0.5]} scale={0.8} />
        <Pine position={[2.9, 0, 0.3]} scale={0.7} color="#33691e" />
      </group>

      {/* stone jetty toward the water */}
      <mesh receiveShadow position={[0, 0.15, 5]}>
        <boxGeometry args={[2.2, 0.16, 5.5]} />
        <meshStandardMaterial color="#b0bec5" roughness={1} />
      </mesh>

      {/* a boy parachuting onto the grassy shore beside the jetty */}
      <Parachutist position={[-4, 0, 4.5]} rotation={0.6} />
    </group>
  )
}

// -------------------------------------------------------- Area: Freelance

/** Wildflower Meadow — three glowing flower blooms, one per client. */
function FreelanceArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
  const stop = STOPS[4].stop

  const blooms = [
    { dx: -3, dz: -1.5, color: '#ffb74d', id: 'free-dongchi' },
    { dx: 0.5, dz: -3, color: '#f48fb1', id: 'free-convose' },
    { dx: 3.6, dz: -0.5, color: '#ffd54f', id: 'free-other' },
  ]

  // deterministic scatter so the meadow looks rich but stable
  const flowers = Array.from({ length: 26 }, (_, i) => {
    const a = (i * 2.39996) % (Math.PI * 2) // golden-angle scatter
    const r = 1.6 + ((i * 37) % 100) / 100 * 4.4
    const palette = ['#f48fb1', '#ffd54f', '#ff8a65', '#ba68c8', '#fff176', '#ef9a9a']
    return {
      p: [Math.cos(a) * r, 0, Math.sin(a) * r * 0.7 + 0.5] as [number, number, number],
      color: palette[i % palette.length],
    }
  })

  return (
    <group position={[stop.x, stop.y, stop.z]}>
      {/* giant clickable blooms */}
      {blooms.map((b) => (
        <group
          key={b.id}
          position={[b.dx, 0, b.dz]}
          onClick={(e) => {
            e.stopPropagation()
            openPanel(b.id)
          }}
        >
          <mesh castShadow position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.09, 0.13, 1.8, 6]} />
            <meshStandardMaterial color="#558b2f" roughness={1} />
          </mesh>
          <mesh castShadow position={[0, 2.1, 0]}>
            <icosahedronGeometry args={[0.85, 0]} />
            <meshStandardMaterial
              color={b.color}
              roughness={0.7}
              flatShading
              emissive={b.color}
              emissiveIntensity={0.18}
            />
          </mesh>
          <Beacon color={b.color} position={[0, 3.4, 0]} panelId={b.id} />
        </group>
      ))}
      {/* wildflower scatter */}
      {flowers.map((f, i) => (
        <Flower key={i} position={f.p} color={f.color} />
      ))}
      <RoundTree position={[-5, 0, 1.5]} scale={0.85} />
      <Boulder position={[5, 0.25, 1.2]} scale={0.9} />
      <GrassHill position={[0, 0, 4.5]} radius={2.4} height={0.7} color="#9ccc65" />
    </group>
  )
}

// ---------------------------------------------- Area: Achievements (Valley)

/** Snow-covered summit with a golden trophy beacon and two prize cairns. */
function AchievementsArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
  const stop = STOPS[5].stop

  return (
    <group position={[stop.x, stop.y, stop.z]}>
      {/* valley walls — a green bowl with openings for the road N and S */}
      <GrassHill position={[-5.2, 0, -0.5]} radius={2.3} height={1.9} color="#7cb342" />
      <GrassHill position={[-3.6, 0, -3.9]} radius={2.1} height={1.7} color="#8bc34a" />
      <GrassHill position={[3.6, 0, -3.9]} radius={2.1} height={1.8} color="#9ccc65" />
      <GrassHill position={[5.2, 0, -0.5]} radius={2.2} height={1.7} color="#8bc34a" />
      <GrassHill position={[-4.3, 0, 3.1]} radius={1.9} height={1.4} color="#9ccc65" />
      <GrassHill position={[4.3, 0, 3.1]} radius={1.9} height={1.5} color="#7cb342" />

      {/* a quiet pond at the valley floor */}
      <mesh receiveShadow position={[0, 0.035, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9, 20]} />
        <meshStandardMaterial color="#4fc3f7" roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.9, 2.25, 20]} />
        <meshStandardMaterial color="#b3e5fc" roughness={0.5} />
      </mesh>

      {/* two clickable prize cairns: awards & education */}
      {[
        { dx: -2.9, dz: 0.9, id: 'ach-awards', color: '#ffd54f' },
        { dx: 2.9, dz: 0.9, id: 'ach-education', color: '#4dd0e1' },
      ].map((c) => (
        <group
          key={c.id}
          position={[c.dx, 0, c.dz]}
          onClick={(e) => {
            e.stopPropagation()
            openPanel(c.id)
          }}
        >
          {/* stacked-stone cairn */}
          <mesh castShadow position={[0, 0.45, 0]}>
            <dodecahedronGeometry args={[0.75, 0]} />
            <meshStandardMaterial color="#b0bec5" roughness={1} flatShading />
          </mesh>
          <mesh castShadow position={[0.1, 1.1, 0]} rotation={[0.4, 0.8, 0.2]}>
            <dodecahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color="#cfd8dc" roughness={1} flatShading />
          </mesh>
          {/* golden star trophy on top */}
          <mesh castShadow position={[0, 1.75, 0]}>
            <octahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color={c.color} metalness={0.6} roughness={0.25} />
          </mesh>
          <Beacon color={c.color} position={[0, 2.6, 0]} panelId={c.id} />
        </group>
      ))}

      {/* pines on the valley walls and floor */}
      <Pine position={[-5.2, 1.75, -0.5]} scale={0.7} color="#33691e" />
      <Pine position={[5.2, 1.55, -0.5]} scale={0.65} />
      <Pine position={[-2.6, 0, 3.6]} scale={0.6} />
      <Boulder position={[-1.5, 0.2, 3]} scale={0.7} color="#b0bec5" />
    </group>
  )
}

// ---------------------------------------------------------- Area: Contact

/** The Last Pier — a calm mountain lake, prayer flags and a wishing tree. */
function ContactArea() {
  const stop = STOPS[6].stop
  return (
    <group position={[stop.x, stop.y, stop.z]}>
      {/* still lake beyond the pier */}
      <mesh receiveShadow position={[0, 0.03, -3]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.5, 24]} />
        <meshStandardMaterial color="#4fc3f7" roughness={0.2} metalness={0.15} />
      </mesh>

      {/* wooden pier */}
      <mesh receiveShadow position={[0, 0.1, 1.5]}>
        <boxGeometry args={[2.6, 0.16, 6]} />
        <meshStandardMaterial color="#c9a06c" roughness={1} />
      </mesh>
      {/* bench at the end of the pier */}
      <mesh castShadow position={[0, 0.55, 3.6]}>
        <boxGeometry args={[2.2, 0.12, 0.6]} />
        <meshStandardMaterial color="#a1887f" roughness={1} />
      </mesh>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.3, 3.6]}>
          <boxGeometry args={[0.12, 0.4, 0.5]} />
          <meshStandardMaterial color="#8d6e63" />
        </mesh>
      ))}

      {/* wishing tree arching over the pier */}
      <group position={[2.8, 0, 0.5]}>
        <mesh castShadow position={[0, 1.2, 0]} rotation={[0, 0, -0.15]}>
          <cylinderGeometry args={[0.16, 0.26, 2.4, 7]} />
          <meshStandardMaterial color="#6d4c41" roughness={1} />
        </mesh>
        <mesh castShadow position={[-0.4, 2.7, 0]}>
          <icosahedronGeometry args={[1.3, 0]} />
          <meshStandardMaterial color="#66bb6a" roughness={0.95} flatShading />
        </mesh>
        {/* prayer-flag ribbon from the tree */}
        {['#ef5350', '#ffd54f', '#4fc3f7', '#aed581', '#ba68c8'].map((c, i) => (
          <mesh key={c} position={[-1.2 - i * 0.75, 2.3 - i * 0.18, 0]} rotation={[0, 0, 0.25]}>
            <planeGeometry args={[0.5, 0.32]} />
            <meshStandardMaterial color={c} side={2} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* lanterns */}
      {[-3.4, 3.4].map((x) => (
        <group key={x} position={[x, 0, 1]}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 1.8, 6]} />
            <meshStandardMaterial color="#455a64" />
          </mesh>
          <mesh position={[0, 1.95, 0]}>
            <sphereGeometry args={[0.22, 10, 8]} />
            <meshStandardMaterial color="#ffe082" emissive="#ffd54f" emissiveIntensity={1.1} />
          </mesh>
        </group>
      ))}

      {/* distant peaks framing the finale */}
      <SnowPeak position={[-6, 0, -8]} radius={3} height={6.5} rock="#7986cb" />
      <SnowPeak position={[6.5, 0, -7.5]} radius={2.6} height={5.5} rock="#9fa8da" />
      <Pine position={[-4.5, 0, 2]} scale={0.85} />
      <Boulder position={[4.2, 0.25, 2.5]} scale={0.9} />
    </group>
  )
}

// ------------------------------------------------------------------ export

/**
 * Wooden section sign — post + plank with the area's name painted on via a
 * canvas texture. Stands beside each stop so visitors always know which
 * section of the journey they're walking through.
 */
function SectionSign({ label, position }: { label: string; position: [number, number, number] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 160
    const ctx = canvas.getContext('2d')!
    // plank face
    ctx.fillStyle = '#a1887f'
    ctx.fillRect(0, 0, 512, 160)
    ctx.fillStyle = '#8d6e63'
    ctx.fillRect(0, 0, 512, 14)
    ctx.fillRect(0, 146, 512, 14)
    // carved lettering
    ctx.fillStyle = '#3e2723'
    ctx.font = 'bold 72px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, 256, 84)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }, [label])

  return (
    <group position={position}>
      {/* post */}
      <mesh castShadow position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 1.5, 6]} />
        <meshStandardMaterial color="#6d4c41" roughness={1} />
      </mesh>
      {/* plank — textured face pointing +z (toward the approaching visitor) */}
      <mesh castShadow position={[0, 1.35, 0]} rotation={[0, 0, -0.03]}>
        <boxGeometry args={[1.9, 0.6, 0.09]} />
        <meshStandardMaterial color="#8d6e63" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.35, 0.05]} rotation={[0, 0, -0.03]}>
        <planeGeometry args={[1.8, 0.52]} />
        <meshStandardMaterial map={texture} roughness={0.85} />
      </mesh>
    </group>
  )
}

/** One sign per journey stop, placed to the side of the walking path. */
function SectionSigns() {
  // Signs stand to the side of each stop, clear of the walkway.
  return (
    <group>
      {areas.map((area, i) => {
        const stop = STOPS[i].stop
        return (
          <SectionSign
            key={area.id}
            label={area.signLabel}
            position={[stop.x + 2.6, stop.y, stop.z + 2.2]}
          />
        )
      })}
    </group>
  )
}

export function Landmarks() {
  return (
    <group>
      <WelcomeArea />
      <SkillsArea />
      <TataArea />
      <AvihangArea />
      <FreelanceArea />
      <AchievementsArea />
      <ContactArea />
      <SectionSigns />
    </group>
  )
}