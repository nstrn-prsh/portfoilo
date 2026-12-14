/**
 * Terrain & Ocean — stylized low-poly islands connected by a boardwalk path.
 *
 * All geometry is procedural (no asset downloads). Instancing keeps draw
 * calls low: palms, rocks, grass tufts each render in 1–3 calls total.
 */

'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  DynamicDrawUsage,
  InstancedMesh,
  Object3D,
  Vector3,
} from 'three'
import { STOPS, pathCurve } from '@/world/layout'

// ------------------------------------------------------------- shared helpers

const dummy = new Object3D()
const pos = new Vector3()

/** Deterministic pseudo-random so the world is identical every load. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Points along the path with distance from every stop, for path-adjacency. */
const PATH_SAMPLES = 220
const pathPoints = Array.from({ length: PATH_SAMPLES + 1 }, (_, i) =>
  pathCurve.getPointAt(i / PATH_SAMPLES),
)

function distToPath(x: number, z: number) {
  let min = Infinity
  for (const p of pathPoints) {
    const dx = p.x - x
    const dz = p.z - z
    const d = dx * dx + dz * dz
    if (d < min) min = d
  }
  return Math.sqrt(min)
}

function distToStops(x: number, z: number) {
  let min = Infinity
  for (const s of STOPS) {
    const dx = s.stop.x - x
    const dz = s.stop.z - z
    const d = Math.hypot(dx, dz)
    if (d < min) min = d
  }
  return min
}

// --------------------------------------------------------- island adjacency

/** Island metadata lives below; mirror the radii here for scatter culling. */
const ISLAND_RADII: Record<string, number> = {
  welcome: 9,
  skills: 12,
  tata: 13,
  avihang: 12,
  freelance: 8,
  achievements: 9,
  contact: 8,
}

/** True when (x,z) sits on solid island ground (mound top radius ≈ 0.82·r). */
function onIsland(x: number, z: number, margin = 0.6) {
  for (const s of STOPS) {
    const r = ISLAND_RADII[s.id] ?? 8
    const d = Math.hypot(s.stop.x - x, s.stop.z - z)
    if (d < r * 0.82 - margin) return true
  }
  return false
}

// ------------------------------------------------------------------- islands

/** One soft mound per area — flat TOP surface at exactly y=0 (walk plane). */
function IslandMound({
  center,
  radius,
  height,
  color,
}: {
  center: Vector3
  radius: number
  height: number
  color: string
}) {
  return (
    <group position={[center.x, 0, center.z]}>
      {/* body: flat top at y=0, extends downward by `height` */}
      <mesh receiveShadow position={[0, -height / 2, 0]}>
        <cylinderGeometry args={[radius * 0.82, radius, height, 9]} />
        <meshStandardMaterial color={color} roughness={1} flatShading />
      </mesh>
      {/* sand skirt under the bottom rim */}
      <mesh receiveShadow position={[0, -height - 0.12, 0]}>
        <cylinderGeometry args={[radius * 0.94, radius * 1.1, 0.35, 9]} />
        <meshStandardMaterial color="#f2dcb0" roughness={1} flatShading />
      </mesh>
    </group>
  )
}

// ------------------------------------------------------------------- boardwalk

function Boardwalk() {
  const ref = useRef<InstancedMesh>(null)
  const COUNT = 240

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    for (let i = 0; i < COUNT; i++) {
      const t = i / (COUNT - 1)
      pathCurve.getPointAt(t, pos)
      const tangent = pathCurve.getTangentAt(t)
      const angle = Math.atan2(tangent.x, tangent.z)
      dummy.position.set(pos.x, 0.06, pos.z)
      dummy.rotation.set(0, angle, 0)
      dummy.scale.set(1.6, 0.12, 1.1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]} receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#c9a06c" roughness={0.95} />
    </instancedMesh>
  )
}

// --------------------------------------------------------------- vegetation

function Palms() {
  const trunkRef = useRef<InstancedMesh>(null)
  const crownRef = useRef<InstancedMesh>(null)

  const transforms = useMemo(() => {
    const rand = seeded(42)
    const list: { p: Vector3; s: number; rot: number; lean: number }[] = []
    // the TATA field stays clear of rounded trees so Javad, Jaber and Maryam read clearly
    const tataStop = STOPS.find((s) => s.id === 'tata')
    let guard = 0
    while (list.length < 42 && guard++ < 3000) {
      const x = (rand() - 0.5) * 110
      const z = 14 - rand() * 125
      const dPath = distToPath(x, z)
      const dStops = distToStops(x, z)
      if (dPath < 2.2 || dStops < 4.5) continue // keep walkable & stops clear
      if (tataStop && Math.hypot(x - tataStop.stop.x, z - tataStop.stop.z) < 11) continue
      if (!onIsland(x, z)) continue // keep on solid ground
      list.push({
        p: new Vector3(x, 0, z),
        s: 0.7 + rand() * 0.8,
        rot: rand() * Math.PI * 2,
        lean: (rand() - 0.5) * 0.25,
      })
    }
    return list
  }, [])

  useLayoutEffect(() => {
    const trunk = trunkRef.current
    const crown = crownRef.current
    if (!trunk || !crown) return
    transforms.forEach(({ p, s, rot, lean }, i) => {
      dummy.position.set(p.x, (1.4 * s) / 2, p.z)
      dummy.rotation.set(lean, rot, lean * 0.7)
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      trunk.setMatrixAt(i, dummy.matrix)

      dummy.position.set(p.x + lean * -1.4 * s, 1.4 * s + 0.15 * s, p.z + lean * 0.7 * s)
      dummy.rotation.set(0, rot, 0)
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      crown.setMatrixAt(i, dummy.matrix)
    })
    trunk.instanceMatrix.needsUpdate = true
    crown.instanceMatrix.needsUpdate = true
  }, [transforms])

  return (
    <>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, transforms.length]} castShadow>
        <cylinderGeometry args={[0.09, 0.16, 1.4, 5]} />
        <meshStandardMaterial color="#8d6e4f" roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, transforms.length]} castShadow>
        <icosahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color="#4e9b5e" roughness={1} flatShading />
      </instancedMesh>
    </>
  )
}

function RocksAndGrass() {
  const rockRef = useRef<InstancedMesh>(null)
  const grassRef = useRef<InstancedMesh>(null)

  const { rocks, grass } = useMemo(() => {
    const rand = seeded(7)
    const rocks: { p: Vector3; s: number; rot: number }[] = []
    const grass: { p: Vector3; s: number; rot: number }[] = []
    let guard = 0
    while ((rocks.length < 26 || grass.length < 60) && guard++ < 6000) {
      const x = (rand() - 0.5) * 110
      const z = 14 - rand() * 125
      if (distToStops(x, z) < 3) continue
      if (distToPath(x, z) < 2.5) continue // keep the boardwalk / road clear of rocks & grass
      if (!onIsland(x, z)) continue
      if (rand() > 0.5 && rocks.length < 26) {
        rocks.push({ p: new Vector3(x, 0.1, z), s: 0.25 + rand() * 0.5, rot: rand() * Math.PI })
      } else if (grass.length < 60) {
        grass.push({ p: new Vector3(x, 0.18, z), s: 0.5 + rand() * 0.7, rot: rand() * Math.PI })
      }
    }
    return { rocks, grass }
  }, [])

  useLayoutEffect(() => {
    const r = rockRef.current
    const g = grassRef.current
    if (r) {
      rocks.forEach(({ p, s, rot }, i) => {
        dummy.position.copy(p)
        dummy.rotation.set(rot, rot * 2, 0)
        dummy.scale.setScalar(s)
        dummy.updateMatrix()
        r.setMatrixAt(i, dummy.matrix)
      })
      r.instanceMatrix.needsUpdate = true
    }
    if (g) {
      grass.forEach(({ p, s, rot }, i) => {
        dummy.position.copy(p)
        dummy.rotation.set(0, rot, 0)
        dummy.scale.set(s, s * 1.6, s)
        dummy.updateMatrix()
        g.setMatrixAt(i, dummy.matrix)
      })
      g.instanceMatrix.needsUpdate = true
    }
  }, [rocks, grass])

  return (
    <>
      <instancedMesh ref={rockRef} args={[undefined, undefined, rocks.length]} castShadow>
        <dodecahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color="#9aa3ab" roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={grassRef} args={[undefined, undefined, grass.length]}>
        <coneGeometry args={[0.14, 0.5, 4]} />
        <meshStandardMaterial color="#7fbf6a" roughness={1} flatShading />
      </instancedMesh>
    </>
  )
}

// --------------------------------------------------------------------- ocean

function Ocean({ lowQuality }: { lowQuality: boolean }) {
  const ref = useRef<InstancedMesh>(null)
  const COLS = lowQuality ? 24 : 40
  const ROWS = lowQuality ? 30 : 48
  const COUNT = COLS * ROWS
  const SPACING = 5

  const origins = useMemo(() => {
    const arr = new Float32Array(COUNT * 2)
    for (let i = 0; i < COLS; i++) {
      for (let j = 0; j < ROWS; j++) {
        arr[i * 2] = (i - COLS / 2) * SPACING
        arr[i * 2 + 1] = (j - ROWS / 2) * SPACING - 45
      }
    }
    return arr
  }, [COLS, ROWS, COUNT])

  useFrame(({ clock }) => {
    const mesh = ref.current
    if (!mesh) return
    const t = clock.elapsedTime
    for (let i = 0; i < COUNT; i++) {
      const ox = origins[i * 2]
      const oz = origins[i * 2 + 1]
      const y =
        Math.sin(t * 0.9 + ox * 0.35 + oz * 0.2) * 0.12 +
        Math.sin(t * 0.6 + oz * 0.3) * 0.1
      dummy.position.set(ox, -0.55 + y, oz)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(SPACING * 1.02, 0.5, SPACING * 1.02)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color="#2fa8c7"
        roughness={0.25}
        metalness={0.1}
        transparent
        opacity={0.92}
      />
    </instancedMesh>
  )
}

// -------------------------------------------------------------------- export

export const ISLANDS: { stop: string; radius: number; height: number; color: string }[] = [
  { stop: 'welcome', radius: 9, height: 1.4, color: '#8fce7a' },
  { stop: 'skills', radius: 12, height: 1.2, color: '#8fce7a' },
  { stop: 'avihang', radius: 12, height: 1.3, color: '#8fce7a' },
  { stop: 'tata', radius: 13, height: 2.6, color: '#a5d488' },
  { stop: 'freelance', radius: 8, height: 1.1, color: '#98cf80' },
  { stop: 'achievements', radius: 9, height: 2.8, color: '#a5d488' },
  { stop: 'contact', radius: 8, height: 1.6, color: '#8fce7a' },
]

export function Terrain({ lowQuality = false }: { lowQuality?: boolean }) {
  return (
    <group>
      {STOPS.map((s, i) => {
        const meta = ISLANDS[i]
        return (
          <IslandMound
            key={s.id}
            center={s.stop}
            radius={meta.radius}
            height={meta.height}
            color={meta.color}
          />
        )
      })}
      <Boardwalk />
      <Palms />
      <RocksAndGrass />
      <Ocean lowQuality={lowQuality} />
    </group>
  )
}