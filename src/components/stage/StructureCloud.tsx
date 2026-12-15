import { useRef, useState } from 'react'
import * as THREE from 'three'
import { SUBSHELLS, configuration, type Subshell } from '../../physics/electrons'
import { hundBoxes, splitCore } from '../../physics/structure'
import { useReducedMotion } from '../useReducedMotion'
import { StageView, type StageFrame } from './StageView'

const POS = 0x2563eb
const NEG = 0xd97706

function reach(n: number): number {
  return 0.55 + 0.34 * n * n
}

function unit(x: number, y: number, z: number): THREE.Vector3 {
  return new THREE.Vector3(x, y, z).normalize()
}

const P_AXES = [unit(1, 0, 0), unit(0, 1, 0), unit(0, 0, 1)]

const D_ORBITALS: THREE.Vector3[][] = [
  [unit(0, 0, 1), unit(0, 0, -1)],
  [unit(1, 0, 0), unit(-1, 0, 0), unit(0, 1, 0), unit(0, -1, 0)],
  [unit(1, 1, 0), unit(1, -1, 0), unit(-1, 1, 0), unit(-1, -1, 0)],
  [unit(1, 0, 1), unit(1, 0, -1), unit(-1, 0, 1), unit(-1, 0, -1)],
  [unit(0, 1, 1), unit(0, -1, 1), unit(0, 1, -1), unit(0, -1, -1)],
]

function lobeMaterial(color: number, opacity: number, glow: THREE.MeshStandardMaterial[]) {
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity,
    roughness: 0.16,
    metalness: 0.05,
    depthWrite: false,
  })
  glow.push(material)
  return material
}

function addLobe(content: THREE.Group, center: THREE.Vector3, radius: number, color: number, opacity: number, order: number, glow: THREE.MeshStandardMaterial[]) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 20), lobeMaterial(color, opacity, glow))
  mesh.position.copy(center)
  mesh.renderOrder = order
  content.add(mesh)
}

function addSpin(content: THREE.Group, position: THREE.Vector3, up: boolean, size: number) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(size, 14, 12),
    new THREE.MeshStandardMaterial({
      color: up ? 0xdbeafe : 0xfbcfe8,
      emissive: up ? 0x3b82f6 : 0xdb2777,
      emissiveIntensity: 0.95,
      roughness: 0.22,
    }),
  )
  mesh.position.copy(position)
  mesh.renderOrder = 30
  content.add(mesh)
}

function spinPair(content: THREE.Group, origin: THREE.Vector3, axis: THREE.Vector3, up: boolean, down: boolean, size: number) {
  if (!up && !down) return
  const tangent = new THREE.Vector3().crossVectors(axis, new THREE.Vector3(0, 1, 0))
  if (tangent.lengthSq() < 1e-8) tangent.crossVectors(axis, new THREE.Vector3(1, 0, 0))
  tangent.normalize().multiplyScalar(size * 1.8)
  if (up) addSpin(content, origin.clone().add(tangent), true, size)
  if (down) addSpin(content, origin.clone().sub(tangent), false, size)
}

function dPositive(orbital: number, dir: THREE.Vector3): boolean {
  const { x, y, z } = dir
  if (orbital === 0) return true
  if (orbital === 1) return x * x - y * y >= 0
  if (orbital === 2) return x * y >= 0
  if (orbital === 3) return x * z >= 0
  return y * z >= 0
}

function addSubshell(content: THREE.Group, fill: Subshell, glow: THREE.MeshStandardMaterial[], faded: boolean) {
  const capacity = SUBSHELLS.find((item) => item.id === fill.id)?.capacity ?? fill.electrons
  const boxes = hundBoxes(fill.electrons, capacity)
  const partial = fill.electrons > 0 && fill.electrons < capacity
  const span = reach(fill.n)
  const opacity = faded ? 0.28 : 0.62
  const order = fill.n * 4 + fill.l
  const dot = Math.max(0.045, span * 0.032)

  if (fill.l === 3) {
    addLobe(content, new THREE.Vector3(), span * 0.78, 0x7c3aed, faded ? 0.08 : 0.16, order, glow)
    boxes.forEach((box, index) => {
      if (!box.up && !box.down) return
      const angle = (index / boxes.length) * Math.PI * 2
      const origin = new THREE.Vector3(Math.cos(angle), 0.15, Math.sin(angle)).multiplyScalar(span * 0.62)
      spinPair(content, origin, unit(Math.cos(angle), 0, Math.sin(angle)), box.up, box.down, dot)
    })
    return
  }

  if (fill.l === 0) {
    const radius = span * 0.82
    addLobe(content, new THREE.Vector3(), radius, 0x93c5fd, faded ? 0.035 : 0.06, order, glow)
    content.add(wireSphere(radius, 0xbfdbfe, faded ? 0.18 : 0.4))
    const box = boxes[0]
    if (box) spinPair(content, new THREE.Vector3(0, radius * 0.92, 0), unit(1, 0, 0), box.up, box.down, dot * 1.35)
    return
  }

  const orbitals = fill.l === 1 ? P_AXES.map((axis) => [axis, axis.clone().multiplyScalar(-1)]) : D_ORBITALS
  orbitals.forEach((lobes, index) => {
    const box = boxes[index] ?? { up: false, down: false }
    const occupied = box.up || box.down
    if (!occupied && !partial) return
    const ghost = !occupied
    lobes.forEach((dir) => {
      const center = dir.clone().multiplyScalar(span * (fill.l === 1 ? 0.55 : 0.48))
      const positive = fill.l === 1 ? dir.x + dir.y + dir.z > 0 : dPositive(index, dir)
      addLobe(content, center, span * (fill.l === 1 ? 0.16 : 0.1), positive ? POS : NEG, ghost ? 0.1 : opacity * 0.85, order, glow)
    })
    if (fill.l === 2 && index === 0 && !ghost) {
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(span * 0.34, span * 0.045, 12, 28),
        lobeMaterial(NEG, opacity * 0.7, glow),
      )
      torus.renderOrder = order
      content.add(torus)
    }
    if (!ghost) {
      const axis = lobes[0]
      spinPair(content, axis.clone().multiplyScalar(span * (fill.l === 1 ? 0.55 : 0.48)), axis, box.up, box.down, dot * 1.35)
    }
  })
}

export function StructureCloud({ z }: { z: number }) {
  const reduced = useReducedMotion()
  const [scope, setScope] = useState<'valence' | 'all'>('valence')
  const [spinCamera, setSpinCamera] = useState(true)
  const glow = useRef<THREE.MeshStandardMaterial[]>([])
  const fills = configuration(z, z).fills
  const parts = splitCore(fills)
  const detailed = scope === 'all' ? fills : parts.valence
  const outerN = detailed.reduce((max, item) => Math.max(max, item.n), 1)
  const hasF = detailed.some((item) => item.l === 3 && item.electrons > 0)

  return (
    <div className="relative h-full w-full">
      <StageView
        label="Занятые орбитали нейтрального атома. Синяя и янтарная доли — знак волновой функции. Голубая и розовая точки — спины электронов одной орбитали. Сцену можно вращать."
        resetKey={`${z}:${scope}`}
        frameKey={scope}
        distance={reach(outerN) * 1.85}
        reduced={reduced}
        autoRotate={spinCamera}
        build={(content) => {
          glow.current = []
          const core = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 24, 18),
            new THREE.MeshStandardMaterial({ color: 0xe25b45, emissive: 0x7f1d1d, emissiveIntensity: 0.6, roughness: 0.35 }),
          )
          content.add(core)
          if (scope === 'valence') {
            const valenceN = new Set(parts.valence.map((item) => item.n))
            const shells = [...new Set(parts.core.map((item) => item.n))].filter((n) => !valenceN.has(n))
            for (const n of shells) {
              addLobe(content, new THREE.Vector3(), reach(n) * 0.62, 0x64748b, 0.09, n, glow.current)
            }
          }
          const valenceIds = new Set(parts.valence.map((item) => item.id))
          for (const fill of detailed) {
            if (fill.electrons <= 0) continue
            addSubshell(content, fill, glow.current, scope === 'all' && !valenceIds.has(fill.id))
          }
          content.add(new THREE.AxesHelper(Math.max(1.2, reach(outerN) * 0.42)))
        }}
        onFrame={(frame: StageFrame) => {
          if (frame.reduced) return
          const pulse = 0.24 + Math.sin(frame.time * 1.35) * 0.06
          for (const material of glow.current) material.emissiveIntensity = pulse
        }}
      />
      <div className="pointer-events-none absolute top-4 left-4 z-10 max-w-sm">
        <p className="text-xs tracking-[0.16em] text-slate-300 uppercase">Электронное строение</p>
        <h1 className="font-sans text-2xl text-white">Орбитали, которые заняты</h1>
      </div>
      <div className="absolute top-4 right-4 z-10 flex max-w-md flex-wrap justify-end gap-2">
        <button type="button" className={chip(scope === 'valence')} aria-pressed={scope === 'valence'} onClick={() => setScope('valence')}>
          Валентные
        </button>
        <button type="button" className={chip(scope === 'all')} aria-pressed={scope === 'all'} onClick={() => setScope('all')}>
          Все оболочки
        </button>
        <button type="button" className={chip(!spinCamera)} aria-pressed={!spinCamera} onClick={() => setSpinCamera((value) => !value)}>
          {spinCamera ? 'Остановить камеру' : 'Крутить камеру'}
        </button>
      </div>
      <p className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#071422] to-transparent px-4 pt-12 pb-3 text-xs text-slate-300">
        Синяя и янтарная доли — знак ψ, не заряд и не два электрона. Голубая точка — спин вверх, розовая — вниз, оба в одной орбитали.
        Серый шар — остов. Красная точка в центре — ядро, не в масштабе.
        {hasF ? ' f-электроны свёрнуты в фиолетовое облако: семь отдельных форм смотрите в лаборатории орбиталей.' : ''}
        <span className="mt-1 block text-slate-400">Размер растёт как n², как боровский радиус. Это схема угловой формы, не точная |ψ|². Тяните, чтобы повернуть.</span>
      </p>
    </div>
  )
}

function wireSphere(radius: number, color: number, opacity: number) {
  const group = new THREE.Group()
  for (let turn = 0; turn < 3; turn += 1) {
    const points: THREE.Vector3[] = []
    for (let step = 0; step <= 80; step += 1) {
      const angle = (step / 80) * Math.PI * 2
      points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0))
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
    )
    if (turn === 1) line.rotation.x = Math.PI / 2
    if (turn === 2) line.rotation.y = Math.PI / 2
    group.add(line)
  }
  return group
}

function chip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-white bg-white text-primary' : 'border-white/40 text-slate-100 hover:bg-white/10'}`
}
