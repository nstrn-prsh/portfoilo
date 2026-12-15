/**
 * Area landmarks — one distinctive NATURAL silhouette per career area:
 * a harbor cove, rolling hills, a grand mountain, an Avihang - Salamat Insurancewith a
 * waterfall, a Independent work, a snowy summit peak and a final lakeside
 * pier. Purely procedural geometry; click targets live here (hotspots open
 * panels — IDs are stable and map to CV content in ContentPanels.tsx).
 */

'use client'

import { useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { CanvasTexture, Group, MathUtils, Mesh, MeshStandardMaterial, Object3D, SRGBColorSpace, Vector3 } from 'three'
import type { InstancedMesh } from 'three'
import { pathCurve, STOPS } from '@/world/layout'
import { areas } from '@/data/world'
import { useJourneyUI } from '@/store/journey'
import { behnamTagAnchor, javadTagAnchor, jaberTagAnchor, maryamTagAnchor, parisaTagAnchor, siavashTagAnchor, poroshatTagAnchor } from './NameTag'
import { ISLANDS } from './Terrain'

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
  leaf = '#388e3c',
}: {
  position: [number, number, number]
  scale?: number
  /** foliage color — overrides the default green (for colorful groves) */
  leaf?: string
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.14, 0.2, 1.4, 6]} />
        <meshStandardMaterial color="#795548" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 1.9, 0]}>
        <icosahedronGeometry args={[0.95, 0]} />
        <meshStandardMaterial color={leaf} roughness={0.95} flatShading />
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

/** Small grass tuft: three thin crossed blades. */
function GrassTuft({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[0, 1.05, 2.1].map((ry, i) => (
        <mesh key={i} position={[0, 0.16, 0]} rotation={[0.12 * (i - 1), ry, 0.1]}>
          <coneGeometry args={[0.035, 0.34, 4]} />
          <meshStandardMaterial color={i === 1 ? '#7cb342' : '#689f38'} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  )
}

// ------------------------------------------------------- Area 1: Welcome

/** Cove: wooden dock, moored boat, reeds and a lookout rock. */
function WelcomeArea() {
  const stop = STOPS[0].stop
  return (
    <group position={[stop.x, stop.y, stop.z]}>

      {/* signpost */}
      <group position={[2.2, 0, -3]}>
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
      {/* moored boat — sits in the water beside the dock */}
      <Boat position={[-4, -0.2, 5]} />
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
    { dx: -4, dz: 2, r: 1.5, h: 1.1, color: '#ff8a65', id: 'skills-core' },
    { dx: -1.6, dz: -4.2, r: 1.7, h: 1.3, color: '#4fc3f7', id: 'skills-frontend' },
    { dx: 1.6, dz: -4.2, r: 1.7, h: 1.3, color: '#aed581', id: 'skills-architecture' },
    { dx: 4, dz: -2, r: 1.5, h: 1.1, color: '#ffd54f', id: 'skills-testing' },
    { dx:2, dz: 3, r: 1.9, h: 1.5, color: '#ba68c8', id: 'skills-other' },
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
        {/* head — bald crown with a dark fringe at the back and sides */}
        <mesh castShadow position={[0, 1.27, 0]}>
          <sphereGeometry args={[0.15, 14, 12]} />
          <meshStandardMaterial color="#f5c9a6" roughness={0.55} />
        </mesh>
        {/* male-pattern hair: nape and side fringe, top stays bare */}
        {[115, 145, 175, 205, 235, 265].map((deg) => {
          const a = (deg * Math.PI) / 180
          return (
            <mesh key={`hair${deg}`} castShadow position={[Math.sin(a) * 0.126, 1.262, Math.cos(a) * 0.126]}>
              <sphereGeometry args={[0.048, 8, 6]} />
              <meshStandardMaterial color="#5d4037" roughness={0.95} flatShading />
            </mesh>
          )
        })}
        {[165, 190, 215].map((deg) => {
          const a = (deg * Math.PI) / 180
          return (
            <mesh key={`nape${deg}`} castShadow position={[Math.sin(a) * 0.112, 1.212, Math.cos(a) * 0.112]}>
              <sphereGeometry args={[0.042, 8, 6]} />
              <meshStandardMaterial color="#5d4037" roughness={0.95} flatShading />
            </mesh>
          )
        })}
        {[-0.142, 0.142].map((x) => (
          <mesh key={`tuft${x}`} castShadow position={[x, 1.24, -0.012]}>
            <sphereGeometry args={[0.042, 8, 6]} />
            <meshStandardMaterial color="#5d4037" roughness={0.95} flatShading />
          </mesh>
        ))}
        {/* goatee on the chin */}
        <mesh castShadow position={[0, 1.196, 0.122]} scale={[1, 1.3, 0.55]}>
          <sphereGeometry args={[0.033, 8, 6]} />
          <meshStandardMaterial color="#5d4037" roughness={0.95} flatShading />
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
 * Parabolic hops with tucked legs, raised arms, bouncing curls and a
 * landing squash. Purely procedural.
 */
function Maryam({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const root = useRef<Group>(null)
  const bodyGroup = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)
  const curls = useRef<Group>(null)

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
    // curls bounce on the hop
    if (curls.current) {
      curls.current.rotation.x = -hop * 0.3
      curls.current.rotation.z = Math.sin(t * 4.8) * 0.06 * hop
    }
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
        {/* short curly hair — a snug cap of tight curls */}
        <mesh castShadow position={[0, 0.935, -0.012]}>
          <sphereGeometry args={[0.152, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#4e342e" roughness={0.95} flatShading />
        </mesh>
        <group ref={curls} position={[0, 0.92, 0]}>
          {/* crown */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3
            return (
              <mesh
                key={`crown${i}`}
                castShadow
                position={[Math.sin(a) * 0.075, 0.145, Math.cos(a) * 0.075 - 0.015]}
              >
                <sphereGeometry args={[0.055, 8, 6]} />
                <meshStandardMaterial color="#4e342e" roughness={0.95} flatShading />
              </mesh>
            )
          })}
          {/* mid ring */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2
            return (
              <mesh
                key={`mid${i}`}
                castShadow
                position={[Math.sin(a) * 0.125, 0.085, Math.cos(a) * 0.125 - 0.015]}
              >
                <sphereGeometry args={[0.058, 8, 6]} />
                <meshStandardMaterial color="#4e342e" roughness={0.95} flatShading />
              </mesh>
            )
          })}
          {/* back and sides — the short curls hug the nape */}
          {[100, 135, 170, 205, 240, 275].map((deg) => {
            const a = (deg * Math.PI) / 180
            return (
              <mesh
                key={`side${deg}`}
                castShadow
                position={[Math.sin(a) * 0.142, -0.005, Math.cos(a) * 0.142 - 0.01]}
              >
                <sphereGeometry args={[0.05, 8, 6]} />
                <meshStandardMaterial color="#4e342e" roughness={0.95} flatShading />
              </mesh>
            )
          })}
          {/* two cheeky fringe curls at the brow */}
          {[-0.06, 0.06].map((x) => (
            <mesh key={`fringe${x}`} castShadow position={[x, 0.06, 0.125]}>
              <sphereGeometry args={[0.045, 8, 6]} />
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
 * Porooshat — a brave girl fighting a giant bug in the TATA field.
 * She wields a sword and strikes at the massive insect beside her.
 * Procedural battle animation with dynamic poses.
 */
function Porooshat({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const root = useRef<Group>(null)
  const bodyGroup = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const sword = useRef<Group>(null)
  const bug = useRef<Group>(null)
  const bugLegs = useRef<Group[]>([])

  useFrame(({ clock }) => {
    if (!root.current) return
    const t = clock.elapsedTime

    // Porooshat: dynamic fighting stance with sword strikes
    const strike = Math.max(0, Math.sin(t * 3.2)) // 0 = ready, 1 = strike
    
    // Body leans into strikes
    if (bodyGroup.current) {
      bodyGroup.current.rotation.x = strike * 0.15
      bodyGroup.current.rotation.z = Math.sin(t * 2.1) * 0.08
      bodyGroup.current.position.y = Math.abs(Math.sin(t * 3.2)) * 0.05
    }

    // Right arm swings the sword
    if (rightArm.current) {
      rightArm.current.rotation.x = -0.8 - strike * 1.2
      rightArm.current.rotation.z = 0.3 + strike * 0.4
    }
    
    // Left arm guards
    if (leftArm.current) {
      leftArm.current.rotation.x = -0.5 + Math.sin(t * 2.8) * 0.2
      leftArm.current.rotation.z = -0.6
    }

    // Sword follows the right arm with a slight delay
    if (sword.current) {
      sword.current.rotation.x = -0.3 - strike * 0.8
      sword.current.rotation.z = Math.sin(t * 4) * 0.1
    }

    // Giant bug: writhing and recoiling from attacks
    if (bug.current) {
      bug.current.rotation.z = Math.sin(t * 2.5) * 0.15
      bug.current.position.y = Math.abs(Math.sin(t * 2.5)) * 0.08
      // Recoil when struck
      const recoil = Math.max(0, Math.sin(t * 3.2 - 0.5))
      bug.current.position.x = recoil * 0.15
      bug.current.scale.setScalar(1 + recoil * 0.05)
    }

    // Bug legs: skittering motion
    bugLegs.current.forEach((leg, i) => {
      if (leg) {
        leg.rotation.x = Math.sin(t * 8 + i * 1.2) * 0.4
        leg.rotation.z = Math.cos(t * 6 + i * 0.8) * 0.2
      }
    })

    // Floating name tag
    root.current.getWorldPosition(poroshatTagAnchor)
    poroshatTagAnchor.y += 1.7
  })

  return (
    <group ref={root} position={position} rotation={[0, rotation, 0]} scale={1.1}>
      {/* Porooshat — the warrior */}
      <group ref={bodyGroup}>
        {/* torso — battle-ready red tunic */}
        <mesh castShadow position={[0, 0.62, 0]}>
          <capsuleGeometry args={[0.12, 0.22, 6, 10]} />
          <meshStandardMaterial color="#c62828" roughness={0.8} flatShading />
        </mesh>
        {/* gold belt */}
        <mesh castShadow position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.135, 0.135, 0.05, 12]} />
          <meshStandardMaterial color="#ffc94d" roughness={0.35} metalness={0.45} />
        </mesh>
        {/* head */}
        <mesh castShadow position={[0, 0.95, 0]}>
          <sphereGeometry args={[0.145, 12, 10]} />
          <meshStandardMaterial color="#f5c9a6" roughness={0.75} />
        </mesh>
        {/* long dark hair flowing behind */}
        <mesh castShadow position={[0, 0.96, -0.08]}>
          <capsuleGeometry args={[0.12, 0.25, 6, 10]} />
          <meshStandardMaterial color="#2c2420" roughness={0.95} flatShading />
        </mesh>
        {/* determined eyes */}
        {[-0.05, 0.05].map((x) => (
          <mesh key={x} position={[x, 0.96, 0.13]}>
            <sphereGeometry args={[0.016, 6, 6]} />
            <meshStandardMaterial color="#3b2f2f" roughness={0.4} />
          </mesh>
        ))}
        {/* right arm — wielding the sword */}
        <group ref={rightArm} position={[0.17, 0.76, 0]}>
          <mesh castShadow position={[0, -0.12, 0]}>
            <capsuleGeometry args={[0.042, 0.16, 4, 8]} />
            <meshStandardMaterial color="#c62828" roughness={0.8} />
          </mesh>
          {/* sword in hand */}
          <group ref={sword} position={[0, -0.28, 0.05]}>
            {/* blade */}
            <mesh castShadow position={[0, 0.25, 0]}>
              <boxGeometry args={[0.03, 0.45, 0.008]} />
              <meshStandardMaterial color="#e0e0e0" roughness={0.2} metalness={0.8} />
            </mesh>
            {/* guard */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.12, 0.02, 0.02]} />
              <meshStandardMaterial color="#ffc94d" roughness={0.3} metalness={0.5} />
            </mesh>
            {/* handle */}
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.015, 0.018, 0.1, 8]} />
              <meshStandardMaterial color="#5d4037" roughness={0.8} />
            </mesh>
          </group>
        </group>
        {/* left arm — shield/guard */}
        <group ref={leftArm} position={[-0.17, 0.76, 0]}>
          <mesh castShadow position={[0, -0.12, 0]}>
            <capsuleGeometry args={[0.042, 0.16, 4, 8]} />
            <meshStandardMaterial color="#c62828" roughness={0.8} />
          </mesh>
          {/* small round shield */}
          <mesh castShadow position={[-0.05, -0.2, 0.08]} rotation={[0, 0, 0.3]}>
            <cylinderGeometry args={[0.08, 0.08, 0.02, 12]} />
            <meshStandardMaterial color="#8d6e63" roughness={0.7} />
          </mesh>
        </group>
      </group>
      {/* legs — combat stance */}
      <group position={[-0.08, 0.48, 0]} rotation={[0.1, 0, 0]}>
        <mesh castShadow position={[0, -0.24, 0]}>
          <capsuleGeometry args={[0.055, 0.34, 4, 8]} />
          <meshStandardMaterial color="#4e342e" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, -0.44, 0.03]}>
          <boxGeometry args={[0.09, 0.07, 0.17]} />
          <meshStandardMaterial color="#3e2723" roughness={0.7} />
        </mesh>
      </group>
      <group position={[0.08, 0.48, 0]} rotation={[-0.15, 0, 0]}>
        <mesh castShadow position={[0, -0.24, 0]}>
          <capsuleGeometry args={[0.055, 0.34, 4, 8]} />
          <meshStandardMaterial color="#4e342e" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, -0.44, 0.03]}>
          <boxGeometry args={[0.09, 0.07, 0.17]} />
          <meshStandardMaterial color="#3e2723" roughness={0.7} />
        </mesh>
      </group>

      {/* Giant Bug — the massive insect opponent, facing Porooshat */}
      <group ref={bug} position={[1.8, 0, 1.3]} rotation={[0, Math.PI * 0.85, 0]} scale={0.4}>
        {/* bulbous abdomen */}
        <mesh castShadow position={[0, 0.35, -0.15]}>
          <sphereGeometry args={[0.35, 12, 10]} />
          <meshStandardMaterial color="#4a148c" roughness={0.7} flatShading />
        </mesh>
        {/* thorax */}
        <mesh castShadow position={[0, 0.4, 0.15]}>
          <sphereGeometry args={[0.25, 10, 8]} />
          <meshStandardMaterial color="#6a1b9a" roughness={0.65} flatShading />
        </mesh>
        {/* head */}
        <mesh castShadow position={[0, 0.38, 0.35]}>
          <sphereGeometry args={[0.18, 10, 8]} />
          <meshStandardMaterial color="#7b1fa2" roughness={0.6} flatShading />
        </mesh>
        {/* menacing red eyes */}
        {[-0.08, 0.08].map((x) => (
          <mesh key={x} position={[x, 0.42, 0.48]}>
            <sphereGeometry args={[0.04, 8, 6]} />
            <meshStandardMaterial color="#ff1744" emissive="#ff1744" emissiveIntensity={0.5} roughness={0.3} />
          </mesh>
        ))}
        {/* mandibles */}
        {[-0.06, 0.06].map((x, i) => (
          <mesh key={i} position={[x, 0.32, 0.5]} rotation={[0.3, 0, i === 0 ? 0.3 : -0.3]}>
            <coneGeometry args={[0.025, 0.12, 6]} />
            <meshStandardMaterial color="#4a148c" roughness={0.5} />
          </mesh>
        ))}
        {/* antennae */}
        {[-0.1, 0.1].map((x, i) => (
          <group key={i} position={[x, 0.52, 0.4]} rotation={[0.4, 0, i === 0 ? 0.3 : -0.3]}>
            <mesh>
              <cylinderGeometry args={[0.012, 0.008, 0.2, 6]} />
              <meshStandardMaterial color="#4a148c" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <sphereGeometry args={[0.025, 6, 6]} />
              <meshStandardMaterial color="#e91e63" roughness={0.4} />
            </mesh>
          </group>
        ))}
        {/* six legs — skittering */}
        {[
          { x: -0.25, z: 0.1, phase: 0 },
          { x: -0.28, z: -0.05, phase: 1 },
          { x: -0.22, z: -0.2, phase: 2 },
          { x: 0.25, z: 0.1, phase: 0.5 },
          { x: 0.28, z: -0.05, phase: 1.5 },
          { x: 0.22, z: -0.2, phase: 2.5 },
        ].map((leg, i) => (
          <group
            key={i}
            ref={(el) => { bugLegs.current[i] = el! }}
            position={[leg.x, 0.25, leg.z]}
            rotation={[0, 0, leg.x < 0 ? 0.6 : -0.6]}
          >
            {/* upper leg */}
            <mesh castShadow position={[0, -0.08, 0]}>
              <capsuleGeometry args={[0.025, 0.12, 4, 6]} />
              <meshStandardMaterial color="#4a148c" roughness={0.7} />
            </mesh>
            {/* lower leg */}
            <mesh castShadow position={[0, -0.2, 0.05]} rotation={[0.4, 0, 0]}>
              <capsuleGeometry args={[0.02, 0.1, 4, 6]} />
              <meshStandardMaterial color="#6a1b9a" roughness={0.7} />
            </mesh>
          </group>
        ))}
        {/* wing cases */}
        {[-0.15, 0.15].map((x, i) => (
          <mesh
            key={i}
            castShadow
            position={[x, 0.5, -0.1]}
            rotation={[0.2, 0, i === 0 ? 0.15 : -0.15]}
          >
            <boxGeometry args={[0.18, 0.35, 0.02]} />
            <meshStandardMaterial 
              color="#9c27b0" 
              roughness={0.4} 
              metalness={0.3}
              transparent 
              opacity={0.8}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/**
 * DancingBoy — Behnam, grooving on the dirt next to Maryam. An alternating
 * arm-pump + hip-sway dance on a steady beat, with a little bounce.
 */
function DancingBoy({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const root = useRef<Group>(null)
  const bodyGroup = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (!root.current) return
    const t = clock.elapsedTime
    const beat = Math.sin(t * 4.6)
    const sway = Math.sin(t * 2.3)
    // slow accent: every ~11 s the arms flow into a both-up "raise the roof"
    const lift = MathUtils.smoothstep(Math.sin(t * 0.575), 0.5, 0.95)
    // and a quick full spin as every 16 s phrase ends
    const spin = MathUtils.smoothstep((t % 16) / 16, 0.88, 0.985)

    // groove: bounce on the beat + a little side-shuffle
    root.current.position.y = Math.abs(beat) * 0.11
    root.current.position.x = position[0] + Math.sin(t * 2.3) * 0.1
    root.current.position.z = position[2] + Math.cos(t * 4.6) * 0.05
    root.current.rotation.y = rotation + sway * 0.35 + spin * Math.PI * 2
    root.current.rotation.z = beat * 0.05

    // arms: alternating pumps that melt into both-up lifts on the accent
    const pumpL = -0.5 - beat * 1.3
    const pumpR = -0.5 + beat * 1.3
    const bothUp = -2.3 - Math.abs(beat) * 0.35
    if (leftArm.current) {
      leftArm.current.rotation.x = MathUtils.lerp(pumpL, bothUp, lift)
      leftArm.current.rotation.z = 0.35 + sway * 0.2 + lift * 0.35
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = MathUtils.lerp(pumpR, bothUp, lift)
      rightArm.current.rotation.z = -0.35 - sway * 0.2 - lift * 0.35
    }
    // knees step out the rhythm, torso nods with the beat
    if (leftLeg.current) leftLeg.current.rotation.x = beat * 0.5
    if (rightLeg.current) rightLeg.current.rotation.x = -beat * 0.5
    if (bodyGroup.current) {
      bodyGroup.current.rotation.x = beat * 0.06
      const sy = MathUtils.lerp(bodyGroup.current.scale.y, 1 - beat * 0.05, 0.4)
      bodyGroup.current.scale.set(2 - sy, sy, 2 - sy)
    }

    // Floating name tag above his head
    root.current.getWorldPosition(behnamTagAnchor)
    behnamTagAnchor.y += 1.5
  })

  return (
    <group ref={root} position={position} rotation={[0, rotation, 0]} scale={1.05}>
      <group ref={bodyGroup}>
        {/* torso — violet tee */}
        <mesh castShadow position={[0, 0.6, 0]}>
          <capsuleGeometry args={[0.115, 0.2, 6, 10]} />
          <meshStandardMaterial color="#7e57c2" roughness={0.85} flatShading />
        </mesh>
        {/* head */}
        <mesh castShadow position={[0, 0.92, 0]}>
          <sphereGeometry args={[0.145, 12, 10]} />
          <meshStandardMaterial color="#f5c9a6" roughness={0.75} />
        </mesh>
        {/* hair — dark crop with a fringe */}
        <mesh castShadow position={[0, 0.935, -0.012]}>
          <sphereGeometry args={[0.152, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#263238" roughness={0.95} flatShading />
        </mesh>
        {/* eyes */}
        {[-0.05, 0.05].map((x) => (
          <mesh key={x} position={[x, 0.93, 0.13]}>
            <sphereGeometry args={[0.015, 6, 6]} />
            <meshStandardMaterial color="#3b2f2f" roughness={0.4} />
          </mesh>
        ))}
        {/* arms — pivots at shoulders, dancing */}
        <group ref={leftArm} position={[-0.16, 0.73, 0]}>
          <mesh castShadow position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.15, 4, 8]} />
            <meshStandardMaterial color="#f5c9a6" roughness={0.8} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.16, 0.73, 0]}>
          <mesh castShadow position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.15, 4, 8]} />
            <meshStandardMaterial color="#f5c9a6" roughness={0.8} />
          </mesh>
        </group>
      </group>
      {/* legs — pivots at hips, charcoal shorts + shoes */}
      <group ref={leftLeg} position={[-0.07, 0.46, 0]}>
        <mesh castShadow position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
          <meshStandardMaterial color="#455a64" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, -0.43, 0.03]}>
          <boxGeometry args={[0.09, 0.06, 0.16]} />
          <meshStandardMaterial color="#263238" roughness={0.7} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.07, 0.46, 0]}>
        <mesh castShadow position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
          <meshStandardMaterial color="#455a64" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, -0.43, 0.03]}>
          <boxGeometry args={[0.09, 0.06, 0.16]} />
          <meshStandardMaterial color="#263238" roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Parachutist — a boy parachuting onto the Avihang - Salamat Insuranceshore in the
 * Avihang field. He descends under a billowing canopy with a lazy sway,
 * lands (the canopy deflates beside him), then is winched back up to
 * jump again — forever. Purely procedural.
 *
 * `girl` swaps the rig to Parisa (pigtails, pink tee, violet canopy) and
 * `phase` staggers the two jump cycles so they never land in sync.
 */
const CHUTE_CYCLE = 13
const CHUTE_DESCEND_END = 9
const CHUTE_LANDED_END = 10.8

function Parachutist({
  position,
  rotation = 0,
  girl = false,
  tag,
  phase = 0,
}: {
  position: [number, number, number]
  rotation?: number
  /** girl rig: pigtails + pink tee + violet canopy (Parisa) */
  girl?: boolean
  /** which named jumper this is — picks the module-const tag anchor */
  tag?: 'siavash' | 'parisa'
  /** cycle offset in seconds so paired jumpers don't land together */
  phase?: number
}) {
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
    const c = (t + phase) % CHUTE_CYCLE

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

    // Floating name tag above the canopy (follows the whole jump cycle)
    const anchor = tag === 'siavash' ? siavashTagAnchor : tag === 'parisa' ? parisaTagAnchor : null
    if (anchor && root.current) {
      root.current.getWorldPosition(anchor)
      anchor.y += 2.95
    }
  })

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <group ref={root}>
        {/* the jumper */}
        <group ref={boy}>
          {/* torso — blue tee (boy) / pink tee (girl) */}
          <mesh castShadow position={[0, 0.52, 0]}>
            <capsuleGeometry args={[0.11, 0.2, 6, 10]} />
            <meshStandardMaterial color={girl ? '#f06292' : '#42a5f5'} roughness={0.85} flatShading />
          </mesh>
          {/* head */}
          <mesh castShadow position={[0, 0.82, 0]}>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color="#f5c9a6" roughness={0.75} />
          </mesh>
          {/* hair — dark crop; the girl adds bouncing pigtails */}
          <mesh castShadow position={[0, 0.835, -0.012]}>
            <sphereGeometry args={[0.147, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={girl ? '#4e342e' : '#263238'} roughness={0.95} flatShading />
          </mesh>
          {girl &&
            [-0.16, 0.16].map((x) => (
              <mesh key={x} castShadow position={[x, 0.84, -0.02]}>
                <sphereGeometry args={[0.06, 8, 6]} />
                <meshStandardMaterial color="#4e342e" roughness={0.95} flatShading />
              </mesh>
            ))}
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

        {/* the canopy — coral dome (boy) / violet dome (girl) with a rim */}
        <group ref={canopy} position={[0, RIM, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.85, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={girl ? '#ab47bc' : '#ff7043'} roughness={0.85} flatShading side={2} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.85, 0.025, 6, 20]} />
            <meshStandardMaterial color={girl ? '#8e24aa' : '#e64a19'} roughness={0.8} />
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

/** Tejarat Bank — five rocky peaks, one per project. */
function TataArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
  const stop = (STOPS.find((s) => s.id === 'tata') ?? STOPS[3]).stop

  const peaks = [
    { dx: 4.5, dz: -3, r: 2.4, h: 6.5, color: '#7986cb', id: 'tata-baharestan' },
    { dx: -1.2, dz: -6, r: 2.9, h: 6, color: '#5c6bc0', id: 'tata-porsan' },
    { dx: 2.2, dz: -3.4, r: 2.2, h: 5.5, color: '#8c9eff', id: 'tata-portal' },
    { dx: 4.8, dz: -0.5, r: 1.9, h: 5, color: '#9fa8da', id: 'tata-design-system' },
    { dx: 5.2, dz: 2, r: 1.9, h: 4.6, color: '#7986cb', id: 'tata-negarestan' },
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
      {/* the team on the dirt's front edge, in the open strip between the
          TATA BANK sign and the rock at the front of the dirt — spread out,
          all facing the settled vantage (SE, where the visitor arrives).
          Javad stands behind his desk with the monitor turned to him. */}
      <ComputerDesk position={[0.5, 0, 4.3]} rotation={-3.5} />
      <Javad position={[1.0, 0, 3.0]} rotation={-0.47} />
      <Jaber position={[1.0, 0, 6.4]} rotation={-0.47} />
      {/* Maryam & behnam shifted to the left side and turned to face the
          bottom of the monitor (toward the visitor/camera) instead of the
          right edge. */}
      <Maryam position={[-2.0, 0, 4.0]} rotation={-0.6} />
      <DancingBoy position={[-1.5, 0, 5.6]} rotation={-0.6} />
      {/* Porooshat fighting the giant bug — positioned to the right of the team */}
      <Porooshat position={[3.5, 0, 4.5]} rotation={-0.8} />
    </group>
  )
}

// --------------------------------------------------------- Area: Avihang

/** Avihang - Salamat Insurancewith a waterfall cliff, lotus pads and a stone jetty. */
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

      {/* Siavash parachuting onto the grassy shore beside the jetty,
          with Parisa jumping the same drop half a cycle behind him */}
      <Parachutist position={[-4, 0, 4.5]} rotation={0.6} tag="siavash" />
      <Parachutist position={[-5.9, 0, 4.1]} rotation={-0.5} girl phase={6.5} tag="parisa" />
    </group>
  )
}

// -------------------------------------------------------- Area: Freelance

/** Independent work — three glowing flower blooms, one per client. */
/** A small bird flying in a lazy loop above the meadow. */
function Bird({ ox = 0, oy = 10, oz = 0, speed = 1, phase = 0 }: { ox?: number; oy?: number; oz?: number; speed?: number; phase?: number }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    const t = clock.elapsedTime * speed + phase
    g.position.set(ox + Math.sin(t) * 2.5, oy + Math.cos(t * 0.6) * 1.2, oz + Math.sin(t * 1.1) * 1.5)
    g.rotation.y = Math.atan2(Math.cos(t) * 2.5, 0)
    g.rotation.z = Math.sin(t) * 0.2
  })
  return (
    <group ref={ref}>
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[0.28, 0.06, 0.45]} />
        <meshStandardMaterial color="#263238" roughness={0.9} flatShading />
      </mesh>
      <mesh castShadow position={[0.02, 0, 0]}>
        <sphereGeometry args={[0.05, 6, 6]} />
        <meshStandardMaterial color="#263238" roughness={0.9} />
      </mesh>
    </group>
  )
}

/** A small school of fish swimming in the cove. */
function Fish({ i = 0 }: { i?: number }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    const t = clock.elapsedTime * 1.4 + i
    g.position.set(Math.sin(t) * 1.6, Math.sin(t * 0.8) * 0.35, Math.cos(t * 1.2) * 1.2)
    g.rotation.y = Math.atan2(Math.cos(t) * 1.6, Math.sin(t) * 1.6)
  })
  return (
    <group ref={ref}>
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[0.22, 0.06, 0.1]} />
        <meshStandardMaterial color="red" roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0.13, 0, 0]}>
        <coneGeometry args={[0.05, 0.1, 6]} />
        <meshStandardMaterial color="#4fc3f7" roughness={0.4} />
      </mesh>
    </group>
  )
}

function FreelanceArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
  const stop = STOPS[4].stop

  const blooms = [
    { dx: -3, dz: -1.5, color: '#ffb74d', id: 'free-dongchi' },
    { dx: 0.5, dz: -3, color: '#f48fb1', id: 'free-convose' },
    { dx: 3.6, dz: -0.5, color: '#ffd54f', id: 'free-other' },
  ]

  // deterministic scatter so the meadow looks rich but stable
  const flowers = Array.from({ length: 64 }, (_, i) => {
    const a = (i * 2.39996) % (Math.PI * 2) // golden-angle scatter
    const r = 1.4 + ((i * 37) % 100) / 100 * 4.9
    const palette = [
      '#f48fb1', '#ffd54f', '#ff8a65', '#ba68c8', '#fff176', '#ef9a9a',
      '#4fc3f7', '#ce93d8', '#ff7043', '#f06292', '#aed581', '#fff59d',
    ]
    return {
      p: [Math.cos(a) * r, 0, Math.sin(a) * r * 0.7 + 0.5] as [number, number, number],
      color: palette[(i * 5) % palette.length],
    }
  })

  // grass tufts filling the gaps between blooms
  const tufts = Array.from({ length: 30 }, (_, i) => {
    const a = (i * 2.39996 + 1.1) % (Math.PI * 2)
    const r = 1.2 + ((i * 61) % 100) / 100 * 5.2
    return [Math.cos(a) * r, 0, Math.sin(a) * r * 0.7 + 0.5] as [number, number, number]
  })

  // colorful grove hugging the island's west edge, clear of the road
  const grove = [
    { p: [-5.6, 0, 3.4] as [number, number, number], s: 0.95, leaf: '#f06292' },
    { p: [-4.4, 0, 4.6] as [number, number, number], s: 0.7, leaf: '#ba68c8' },
    { p: [-6.1, 0, 1.4] as [number, number, number], s: 0.8, leaf: '#ffb74d' },
    { p: [-3.6, 0, 5.6] as [number, number, number], s: 0.6, leaf: '#e57373' },
  ]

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
      {/* grass tufts between the blooms */}
      {tufts.map((t, i) => (
        <GrassTuft key={i} position={t} />
      ))}
      {/* colorful grove on the west edge */}
      {grove.map((g, i) => (
        <RoundTree key={i} position={g.p} scale={g.s} leaf={g.leaf} />
      ))}
      <RoundTree position={[-5, 0, 1.5]} scale={0.85} />
      <Boulder position={[7, 0.25, -2]} scale={0.9} />
      {/* road kept clear — no hill on the boardwalk approach */}

      {/* fish schooling in the cove */}
      <group position={[6.5, -5, 0.5]}>
        {[0, 1, 2, 3].map((i) => <Fish key={i} i={i} />)}
      </group>

      {/* birds flying in the sky above the meadow */}
      <group>
        <Bird ox={-5} oy={5} oz={-2} speed={0.9} phase={0} />
        <Bird ox={1} oy={6} oz={2} speed={1.1} phase={2} />
        <Bird ox={6} oy={7} oz={-4} speed={0.8} phase={4} />
      </group>
    </group>
  )
}

// -------------------------------------------- Area: Achievements (Rainy City)

const rainDummy = new Object3D()

/** Procedural downpour — instanced streaks falling inside a soft cylinder. */
function Rain({ count = 260, radius = 6.4, height = 6.5 }: { count?: number; radius?: number; height?: number }) {
  const ref = useRef<InstancedMesh>(null)
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        a: (i * 2.39996) % (Math.PI * 2),
        r: Math.sqrt(((i * 127) % 100) / 100) * radius,
        speed: 5.5 + (((i * 53) % 100) / 100) * 3,
        off: (((i * 91) % 100) / 100) * height,
      })),
    [count, radius, height],
  )

  useFrame(({ clock }) => {
    const mesh = ref.current
    if (!mesh) return
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const s = seeds[i]
      const y = height + 0.4 - ((t * s.speed + s.off) % (height + 0.6))
      rainDummy.position.set(Math.cos(s.a) * s.r + Math.sin(t * 0.6 + i) * 0.06, y, Math.sin(s.a) * s.r)
      rainDummy.rotation.set(0, 0, 0.09)
      rainDummy.updateMatrix()
      mesh.setMatrixAt(i, rainDummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.022, 0.55, 0.022]} />
      <meshStandardMaterial color="#b3e5fc" transparent opacity={0.45} roughness={0.4} />
    </instancedMesh>
  )
}

/** A grey city district in the rain — wet plaza, glowing tower blocks,
 *  low clouds and a steady downpour. The two glass kiosks remain the
 *  clickable awards & education hotspots. */
function AchievementsArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
  const stop = STOPS[5].stop

  // tower-skin texture: bright happy facade with a grid of lit windows
  const facade = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 192
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#f5f7fa'
    ctx.fillRect(0, 0, 128, 192)
    // deterministic pseudo-random per window cell
    const hash = (row: number, col: number) => {
      const v = Math.sin(row * 127.1 + col * 311.7) * 43758.5453
      return v - Math.floor(v)
    }
    const happy = ['#fff176', '#ffd54f', '#81d4fa', '#ff8a80', '#aed581', '#ce93d8']
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 6; col++) {
        ctx.fillStyle = hash(row, col) > 0.35 ? happy[(row * 7 + col) % happy.length] : '#cfd8dc'
        ctx.fillRect(10 + col * 19, 10 + row * 20, 11, 13)
      }
    }
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }, [])

  const towers = [
    { p: [2.8, 0, -2.4] as [number, number, number], w: 1.5, h: 4.8, d: 1.5 },
    { p: [4.6, 0, -1.2] as [number, number, number], w: 1.25, h: 3.6, d: 1.25 },
    { p: [5.0, 0, 1.0] as [number, number, number], w: 1.35, h: 5.2, d: 1.35 },
    { p: [3.4, 0, 2.6] as [number, number, number], w: 1.1, h: 3.0, d: 1.1 },
    { p: [1.0, 0, -4.4] as [number, number, number], w: 1.1, h: 2.6, d: 1.1 },
    { p: [-3.8, 0, -3.4] as [number, number, number], w: 1.3, h: 3.4, d: 1.3 },
    { p: [-4.6, 0, 1.8] as [number, number, number], w: 1.2, h: 4.2, d: 1.2 },
  ]

  return (
    <group position={[stop.x, stop.y, stop.z]}>
      {/* bright sunny plaza */}
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.7, 26]} />
        <meshStandardMaterial color="#f1f8e9" roughness={0.5} metalness={0.05} />
      </mesh>
      {/* puddles catching the grey light */}
      {[
        { p: [-1.3, 2.3], r: 0.85 },
        { p: [3.5, -0.3], r: 0.6 },
        { p: [0.7, -2.8], r: 0.5 },
      ].map((pu) => (
        <mesh key={`${pu.p[0]}${pu.p[1]}`} position={[pu.p[0], 0.035, pu.p[1]]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[pu.r, 14]} />
          <meshStandardMaterial color="#81d4fa" roughness={0.12} metalness={0.35} />
        </mesh>
      ))}

      {/* tower blocks with lit windows */}
      {towers.map((b, i) => (
        <mesh key={i} castShadow position={[b.p[0], b.h / 2, b.p[2]]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial
            map={facade}
            emissive="#ffffff"
            emissiveMap={facade}
            emissiveIntensity={0.32}
            roughness={0.85}
          />
        </mesh>
      ))}

      {/* fluffy white rainy clouds with a happy rainbow behind them */}
      {[
        { p: [-2.6, 7.0, -2.2] as [number, number, number], s: [3.0, 0.8, 2.0] as [number, number, number] },
        { p: [2.4, 7.6, 1.2] as [number, number, number], s: [3.4, 0.9, 2.2] as [number, number, number] },
        { p: [5.2, 6.8, -3.0] as [number, number, number], s: [2.6, 0.7, 1.8] as [number, number, number] },
        { p: [-0.8, 8.0, 3.4] as [number, number, number], s: [2.8, 0.7, 1.9] as [number, number, number] },
      ].map((c, i) => (
        <mesh key={i} position={c.p} scale={c.s}>
          <sphereGeometry args={[1, 10, 7]} />
          <meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.9} />
        </mesh>
      ))}
      {/* rainbow arching above the district */}
      {[
        '#ff6b6b', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd', '#4834d4',
      ].map((color, i) => (
        <mesh
          key={`rainbow-${i}`}
          position={[0, 3.6, -7]}
          rotation={[6, 0, 0]}
          scale={[1, 1, 0.5]}
        >
          <torusGeometry args={[4.2 - i * 0.32, 0.05, 12, 12, Math.PI]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.55}
            emissive={color}
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}

      {/* the downpour */}
      <Rain />

      {/* clickable glass kiosk: awards */}
      {[
        { dx: -2.9, dz: 0.9, id: 'ach-awards', color: '#ffd54f' },
      ].map((c) => (
        <group
          key={c.id}
          position={[c.dx, 0, c.dz]}
          onClick={(e) => {
            e.stopPropagation()
            openPanel(c.id)
          }}
        >
          {/* glass kiosk tower */}
          <mesh castShadow position={[0, 1.15, 0]}>
            <boxGeometry args={[0.85, 2.3, 0.85]} />
            <meshStandardMaterial
              color="#4dd0e1"
              emissive={c.color}
              emissiveIntensity={0.22}
              roughness={0.25}
              metalness={0.4}
              transparent
              opacity={0.85}
            />
          </mesh>
          <mesh castShadow position={[0, 2.45, 0]}>
            <boxGeometry args={[1.0, 0.12, 1.0]} />
            <meshStandardMaterial color="#546e7a" roughness={0.6} metalness={0.3} />
          </mesh>
          {/* golden star trophy on top */}
          <mesh castShadow position={[0, 2.95, 0]}>
            <octahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color={c.color} metalness={0.6} roughness={0.25} />
          </mesh>
          <Beacon color={c.color} position={[0, 3.8, 0]} panelId={c.id} />
        </group>
      ))}
    </group>
  )
}

// ---------------------------------------------------------- Area: Contact

/** Contact — a calm mountain lake, prayer flags and a wishing tree. */
function ContactArea() {
  const openPanel = useJourneyUI((s) => s.openPanel)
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

      {/* a green valley embracing the lake — soft hills ring the far and side
          edges, leaving the pier side open (no mountains here) */}
      <GrassHill position={[-4.6, 0, -6.6]} radius={2.2} height={1.5} color="#7cb342" />
      <GrassHill position={[-1.6, 0, -7.8]} radius={2.0} height={1.2} color="#8bc34a" />
      <GrassHill position={[1.8, 0, -8.6]} radius={2.1} height={1.35} color="#9ccc65" />
      <GrassHill position={[4.8, 0, -6.2]} radius={2.0} height={1.25} color="#7cb342" />
      <GrassHill position={[5.4, 0, -2.8]} radius={1.7} height={1.0} color="#8bc34a" />
      <GrassHill position={[-5.4, 0, -3.2]} radius={1.7} height={1.05} color="#9ccc65" />
      {/* a little pond tucked into the valley floor */}
      <mesh receiveShadow position={[-3.2, 0.03, -2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.15, 16]} />
        <meshStandardMaterial color="#4fc3f7" roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[-3.2, 0.02, -2.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.4, 16]} />
        <meshStandardMaterial color="#b3e5fc" roughness={0.5} />
      </mesh>
      <Pine position={[-4.6, 1.35, -4.6]} scale={0.6} color="#33691e" />
      <Pine position={[4.8, 1.1, -4.2]} scale={0.55} />
      <Pine position={[-4.5, 0, 2]} scale={0.85} />
      <Boulder position={[4.2, 0.25, 2.5]} scale={0.9} />

      {/* contact beacon — clickable diamond above the pier bench */}
      <Beacon color="#4fc3f7" position={[0, 2.5, 3.6]} panelId="contact" />
      {/* contact beacon — above the wishing tree */}
      <Beacon color="#ffd54f" position={[2.8, 4.2, 0.5]} panelId="contact" />
    </group>
  )
}

// ------------------------------------------------------------------ export

/**
 * Wooden section sign — post + plank with the area's name painted on via a
 * canvas texture. Stands beside each stop so visitors always know which
 * section of the journey they're walking through.
 */
function SectionSign({
  label,
  position,
  rotation = 0,
}: {
  label: string
  position: [number, number, number]
  rotation?: number
}) {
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
    <group position={position} rotation={[0, rotation, 0]}>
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

/**
 * One sign per journey stop, standing beside the point where the walk path
 * crosses INTO that area's green island top — so every green area announces
 * itself right where you step onto it. The plank faces back along the road,
 * toward the approaching visitor.
 */
function SectionSigns() {
  return (
    <group>
      {areas.map((area, i) => {
        const stop = STOPS[i].stop
        const greenR = ISLANDS[i].radius * 0.82
        // walk the curve segment that approaches this stop and find where it
        // first crosses the island's flat green top (i=0 starts there, so use
        // its outbound crossing instead)
        const from = i === 0 ? 0.002 : (i - 1) / 6 + 0.012
        const to = i === 0 ? 1 / 6 - 0.012 : i / 6 - 0.012
        const p = new Vector3()
        const tangent = new Vector3()
        let cross: Vector3 | null = null
        for (let t = from; t <= to; t += 0.0015) {
          pathCurve.getPointAt(t, p)
          if (p.distanceTo(stop) <= greenR) {
            cross = p.clone()
            pathCurve.getTangentAt(t, tangent)
            break
          }
        }
        // fallback: the old beside-the-stop spot if no crossing was found
        const base = cross ?? new Vector3(stop.x + 2.6, stop.y, stop.z + 2.2)
        // step a little inward along the road so the post sits on the grass,
        // then push it sideways, on the side that points toward the stop
        const inward = cross
          ? tangent.clone().multiplyScalar(0.55)
          : new Vector3()
        const side = new Vector3(-tangent.z, 0, tangent.x).normalize()
        const toStop = new Vector3(stop.x - base.x, 0, stop.z - base.z)
        if (side.dot(toStop) < 0) side.negate()
        const sideDist = i === 4 ? 7 : 1.9
        const pos = base.add(inward).add(side.multiplyScalar(sideDist))
        // plank face (+z) points back along the road, at the approaching
        // visitor so the lettering reads forward (not mirrored)
        let rotation = Math.atan2(-tangent.x, -tangent.z)
        // TATA sign faces the opposite way so it reads from this side of the road
        if (i === 3) rotation += Math.PI
        // Avihang sign turned a little to the left so it reads better from the road
        if (i === 2) rotation += -1.25
        // Freelance sign flipped 360° so it faces the incoming visitor
        if (i === 4) rotation += Math.PI
        if (i === 5) rotation += Math.PI
        return (
          <SectionSign
            key={area.id}
            label={area.signLabel}
            position={[pos.x + (i === 3 ? -10 : 0) + (i === 4 ? 3: 0)+ (i === 5 ? -3: 0), pos.y, pos.z]}
            rotation={rotation}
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