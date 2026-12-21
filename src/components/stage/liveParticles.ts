import * as THREE from 'three'
import type { StageFrame } from './StageView'
import { nucleonDot, nucleonKinds, nucleonPosition, nucleusRadius } from './nucleons'

const FLASH = new THREE.Color(0xfff6d8)
const GOLDEN = Math.PI * (3 - Math.sqrt(5))

const LOOK = {
  proton: { color: 0xe25b45, emissive: 0x7f1d1d, intensity: 0.45, roughness: 0.38, metalness: 0.08 },
  neutron: { color: 0xc5d0dc, emissive: 0x1e293b, intensity: 0.18, roughness: 0.5, metalness: 0.04 },
  electron: { color: 0xdbeafe, emissive: 0x60a5fa, intensity: 0.85, roughness: 0.25, metalness: 0 },
} as const

export type ParticleKind = keyof typeof LOOK

export type ParticleSpec = {
  id: string
  kind: ParticleKind
  position: THREE.Vector3
  scale: number
  parent: THREE.Object3D
  color?: number
  emissive?: number
  intensity?: number
}

type LiveBody = {
  mesh: THREE.Mesh
  material: THREE.MeshStandardMaterial
  target: THREE.Vector3
  baseScale: number
  baseEmissive: THREE.Color
  baseIntensity: number
  born: number
  leaving: boolean
  offset: THREE.Vector3
  destination: THREE.Vector3
  nextChange: number
}

export type LiveSet = {
  geometry: THREE.SphereGeometry
  bodies: Map<string, LiveBody>
  primed: boolean
}

export function createLiveSet(): LiveSet {
  return {
    geometry: new THREE.SphereGeometry(1, 20, 14),
    bodies: new Map(),
    primed: false,
  }
}

export function settle(frame: StageFrame, primed: boolean): number {
  if (!primed || frame.reduced) return 1
  return 1 - Math.exp(-frame.dt * 8)
}

export function nucleonSpecs(protons: number, neutrons: number, parent: THREE.Object3D): ParticleSpec[] {
  const kinds = nucleonKinds(protons, neutrons)
  const radius = nucleusRadius(kinds.length)
  const scale = nucleonDot(kinds.length, radius)
  const slots = { proton: [] as number[], neutron: [] as number[] }
  kinds.forEach((proton, index) => slots[proton ? 'proton' : 'neutron'].push(index))
  const specs: ParticleSpec[] = []
  for (const kind of ['proton', 'neutron'] as const) {
    slots[kind].forEach((slot, order) => {
      specs.push({
        id: `${kind === 'proton' ? 'p' : 'n'}${order}`,
        kind,
        position: nucleonPosition(slot, kinds.length, radius),
        scale,
        parent,
      })
    })
  }
  return specs
}

export function electronCloudPosition(index: number, count: number, radius: number): THREE.Vector3 {
  const y = count === 1 ? 0 : 1 - (2 * (index + 0.5)) / count
  const ring = Math.sqrt(Math.max(0, 1 - y * y))
  const theta = GOLDEN * index
  const layer = radius * (0.72 + (0.22 * ((index * 17) % 5)) / 4)
  return new THREE.Vector3(Math.cos(theta) * ring * layer, y * layer, Math.sin(theta) * ring * layer)
}

export function reconcile(set: LiveSet, specs: ParticleSpec[], frame: StageFrame, moving = true) {
  const first = !set.primed
  const glide = first || frame.reduced ? 1 : 1 - Math.exp(-frame.dt * 8)
  const wanted = new Set(specs.map((spec) => spec.id))
  for (const spec of specs) {
    const existing = set.bodies.get(spec.id)
    if (!existing) {
      set.bodies.set(spec.id, spawn(set, spec, frame.time, first))
      continue
    }
    retarget(existing, spec, frame.time, glide)
    if (frame.reduced) existing.offset.set(0, 0, 0)
    else if (moving) {
      if (frame.time >= existing.nextChange) {
        const amplitude = spec.kind === 'electron' ? spec.position.length() * 0.32 : spec.scale * 0.28
        existing.destination.randomDirection().multiplyScalar(amplitude * Math.cbrt(Math.random()))
        existing.nextChange = frame.time + 0.12 + Math.random() * 0.28
      }
      existing.offset.lerp(existing.destination, 1 - Math.exp(-frame.dt * 12))
    }
    existing.target.add(existing.offset)
  }
  for (const [id, body] of set.bodies) {
    if (wanted.has(id) || body.leaving) continue
    body.leaving = true
    body.born = first ? frame.time - 5 : frame.time
    body.target.copy(body.mesh.position)
  }
  const drop: string[] = []
  for (const [id, body] of set.bodies) {
    const age = frame.time - body.born
    const flash = Math.exp(-age / 0.2)
    if (body.leaving && age > 0.34) {
      drop.push(id)
      continue
    }
    const life = body.leaving ? Math.max(0, 1 - age / 0.32) : 1 - Math.exp(-age / 0.045)
    body.mesh.position.lerp(body.target, body.leaving ? 0 : glide)
    body.mesh.scale.setScalar(Math.max(0.001, body.baseScale * life * (1 + 0.22 * flash)))
    body.material.emissive.copy(body.baseEmissive).lerp(FLASH, Math.min(1, flash))
    body.material.emissiveIntensity = body.baseIntensity + 3.4 * flash
  }
  for (const id of drop) {
    const body = set.bodies.get(id)
    if (!body) continue
    body.mesh.removeFromParent()
    body.material.dispose()
    set.bodies.delete(id)
  }
  set.primed = true
}

export function anyId(set: LiveSet, prefix: string): boolean {
  for (const id of set.bodies.keys()) {
    if (id.startsWith(prefix)) return true
  }
  return false
}

function spawn(set: LiveSet, spec: ParticleSpec, time: number, quiet: boolean): LiveBody {
  const look = LOOK[spec.kind]
  const emissive = spec.emissive ?? look.emissive
  const intensity = spec.intensity ?? look.intensity
  const material = new THREE.MeshStandardMaterial({
    color: spec.color ?? look.color,
    emissive,
    emissiveIntensity: intensity,
    roughness: look.roughness,
    metalness: look.metalness,
  })
  const mesh = new THREE.Mesh(set.geometry, material)
  mesh.position.copy(spec.position)
  spec.parent.add(mesh)
  return {
    mesh,
    material,
    target: spec.position.clone(),
    baseScale: spec.scale,
    baseEmissive: new THREE.Color(emissive),
    baseIntensity: intensity,
    born: quiet ? time - 5 : time,
    leaving: false,
    offset: new THREE.Vector3(),
    destination: new THREE.Vector3(),
    nextChange: time,
  }
}

function retarget(body: LiveBody, spec: ParticleSpec, time: number, glide: number) {
  const look = LOOK[spec.kind]
  if (spec.color !== undefined) body.material.color.set(spec.color)
  body.baseEmissive.set(spec.emissive ?? look.emissive)
  body.baseIntensity = spec.intensity ?? look.intensity
  if (body.leaving) {
    body.leaving = false
    body.born = time
    body.baseScale = spec.scale
  } else {
    body.baseScale += (spec.scale - body.baseScale) * glide
  }
  body.target.copy(spec.position)
  if (body.mesh.parent !== spec.parent) {
    spec.parent.attach(body.mesh)
    body.mesh.quaternion.identity()
  }
}
