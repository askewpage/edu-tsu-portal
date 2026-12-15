import { useRef, useState } from 'react'
import * as THREE from 'three'
import { bohrShells, configuration, principalShells } from '../../physics/electrons'
import { useReducedMotion } from '../useReducedMotion'
import { createLiveSet, nucleonSpecs, reconcile, settle, type LiveSet, type ParticleSpec } from './liveParticles'
import { StageView } from './StageView'
import { nucleusRadius } from './nucleons'

const SUBSHELL_COLOR = [0x60a5fa, 0x34d399, 0xfbbf24, 0xc084fc]

type ElectronDot = { n: number; color: number }

function bohrDots(electrons: number): ElectronDot[] {
  return bohrShells(electrons).flatMap((shell) =>
    Array.from({ length: shell.count }, () => ({ n: shell.n, color: 0x93c5fd })),
  )
}

function configDots(z: number, electrons: number): ElectronDot[] {
  return configuration(z, electrons).fills.flatMap((fill) =>
    Array.from({ length: fill.electrons }, () => ({ n: fill.n, color: SUBSHELL_COLOR[fill.l] ?? 0x93c5fd })),
  )
}

function shellRadius(n: number, core: number, maxN: number): number {
  const span = Math.max(maxN - 1, 1)
  return core + 0.7 + ((n - 1) / span) * (1.15 + maxN * 0.55)
}

export function ShellCloud({
  z,
  neutrons,
  electrons,
  mode,
}: {
  z: number
  neutrons: number
  electrons: number
  mode: 'bohr' | 'config'
}) {
  const reduced = useReducedMotion()
  const [spinCamera, setSpinCamera] = useState(true)
  const modelRef = useRef<ShellModel | null>(null)
  const viewRef = useRef({ z, neutrons, electrons, mode })
  viewRef.current = { z, neutrons, electrons, mode }
  const dots = mode === 'bohr' ? bohrDots(electrons) : configDots(z, electrons)
  const maxN = dots.reduce((max, dot) => Math.max(max, dot.n), 1)
  const core = nucleusRadius(Math.max(0, z) + Math.max(0, neutrons))
  const outer = shellRadius(maxN, core, maxN)
  const bohr = new Map(bohrShells(electrons).map((shell) => [shell.n, shell.count]))
  const quantum = new Map(principalShells(configuration(z, electrons).fills).map((shell) => [shell.n, shell.count]))
  const diverge = [...new Set([...bohr.keys(), ...quantum.keys()])].some((n) => (bohr.get(n) ?? 0) !== (quantum.get(n) ?? 0))

  return (
    <div className="relative h-full w-full">
      <StageView
        label={
          mode === 'bohr'
            ? 'Оболочки Бора: электроны заполняют уровни по ёмкости 2n². Сцену можно вращать.'
            : 'Электроны разложены по главному числу из электронной конфигурации. Цвет — тип подоболочки. Сцену можно вращать.'
        }
        resetKey="shells"
        distance={outer * 2.35}
        reduced={reduced}
        autoRotate={spinCamera}
        build={(content) => {
          modelRef.current = createShellModel(content)
        }}
        onFrame={(frame) => {
          const model = modelRef.current
          if (!model) return
          const view = viewRef.current
          const nextDots = view.mode === 'bohr' ? bohrDots(view.electrons) : configDots(view.z, view.electrons)
          const nextMax = nextDots.reduce((max, dot) => Math.max(max, dot.n), 1)
          const nextCore = nucleusRadius(Math.max(0, view.z) + Math.max(0, view.neutrons))
          const bohrCounts = new Map(bohrShells(view.electrons).map((shell) => [shell.n, shell.count]))
          const quantumCounts = new Map(principalShells(configuration(view.z, view.electrons).fills).map((shell) => [shell.n, shell.count]))
          const grouped = new Map<number, ElectronDot[]>()
          for (const dot of nextDots) {
            const list = grouped.get(dot.n) ?? []
            list.push(dot)
            grouped.set(dot.n, list)
          }
          const specs: ParticleSpec[] = nucleonSpecs(view.z, view.neutrons, model.nucleus)
          const seen = new Map<number, number>()
          nextDots.forEach((dot, index) => {
            const shell = model.shells.get(dot.n) ?? addShell(model, dot.n)
            const members = grouped.get(dot.n) ?? []
            const local = seen.get(dot.n) ?? 0
            seen.set(dot.n, local + 1)
            specs.push({
              id: `e${index}`,
              kind: 'electron',
              position: shellSlot(local, members.length, shellRadius(dot.n, nextCore, nextMax)),
              scale: Math.max(0.04, Math.min(0.09, 1.4 / Math.sqrt(members.length + 2))),
              parent: shell.group,
              color: dot.color,
              emissive: dot.color,
              intensity: 0.55,
            })
          })
          const glide = settle(frame, model.particles.primed)
          reconcile(model.particles, specs, frame)
          const glowRadius = nextCore * 1.08
          model.scratch.set(glowRadius, glowRadius, glowRadius)
          model.glow.scale.lerp(model.scratch, glide)
          model.glow.visible = view.z + view.neutrons > 0
          for (const [n, shell] of model.shells) {
            const members = grouped.get(n)
            shell.ring.visible = Boolean(members && members.length > 0)
            if (!members || members.length === 0) continue
            const mismatch = (bohrCounts.get(n) ?? 0) !== (quantumCounts.get(n) ?? 0)
            const radius = shellRadius(n, nextCore, nextMax)
            shell.ring.scale.lerp(model.scratch.set(radius, radius, radius), glide)
            for (const material of shell.materials) {
              material.color.set(mismatch ? 0xfbbf24 : 0x9fb0c3)
              material.opacity = mismatch ? 0.7 : 0.32
            }
          }
        }}
      />
      <div className="absolute top-4 right-4 z-10 flex max-w-[28rem] flex-wrap justify-end gap-2">
        <button type="button" className={chip(!spinCamera)} aria-pressed={!spinCamera} onClick={() => setSpinCamera((value) => !value)}>
          {spinCamera ? 'Остановить камеру' : 'Крутить камеру'}
        </button>
      </div>
      <p className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#071422] to-transparent px-4 pt-12 pb-3 text-xs text-slate-300">
        {mode === 'bohr'
          ? 'Кольца — ёмкости 2n². Электроны одного цвета, потому что модель Бора не знает s, p, d, f.'
          : 'Цвет: синий s, зелёный p, янтарный d, фиолетовый f. Радиус кольца — главное число n, не орбита.'}
        {diverge ? ' Жёлтое кольцо — уровень, где два счёта не совпали.' : ' На этом атоме суммы по n совпадают.'}
        <span className="mt-1 block text-slate-400">Движение электронов схематическое. Тяните сцену, чтобы повернуть.</span>
      </p>
    </div>
  )
}

type ShellRig = {
  group: THREE.Group
  ring: THREE.Group
  materials: THREE.LineBasicMaterial[]
}

type ShellModel = {
  nucleus: THREE.Group
  glow: THREE.Mesh
  particles: LiveSet
  shells: Map<number, ShellRig>
  scratch: THREE.Vector3
}

function createShellModel(content: THREE.Group): ShellModel {
  const nucleus = new THREE.Group()
  nucleus.userData.spin = 0.12
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xe25b45, transparent: true, opacity: 0.08, depthWrite: false }),
  )
  nucleus.add(glow)
  content.add(nucleus)
  const model: ShellModel = {
    nucleus,
    glow,
    particles: createLiveSet(),
    shells: new Map(),
    scratch: new THREE.Vector3(),
  }
  for (let n = 1; n <= 8; n += 1) addShell(model, n, content)
  return model
}

function addShell(model: ShellModel, n: number, content?: THREE.Object3D): ShellRig {
  const existing = model.shells.get(n)
  if (existing) return existing
  const group = new THREE.Group()
  group.userData.spin = 0.22 + n * 0.045
  const ring = unitRings()
  ring.group.visible = false
  group.add(ring.group)
  const host = content ?? model.nucleus.parent
  host?.add(group)
  const rig = { group, ring: ring.group, materials: ring.materials }
  model.shells.set(n, rig)
  return rig
}

function unitRings(): { group: THREE.Group; materials: THREE.LineBasicMaterial[] } {
  const group = new THREE.Group()
  const materials: THREE.LineBasicMaterial[] = []
  for (let turn = 0; turn < 3; turn += 1) {
    const points: THREE.Vector3[] = []
    for (let step = 0; step <= 96; step += 1) {
      const angle = (step / 96) * Math.PI * 2
      points.push(new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0))
    }
    const material = new THREE.LineBasicMaterial({ color: 0x9fb0c3, transparent: true, opacity: 0.32 })
    materials.push(material)
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material)
    if (turn === 1) line.rotation.x = Math.PI / 2
    if (turn === 2) line.rotation.y = Math.PI / 2
    group.add(line)
  }
  return { group, materials }
}

function shellSlot(index: number, count: number, radius: number): THREE.Vector3 {
  const wedge = count === 1 ? 0 : (index + 0.5) / count
  const theta = wedge * Math.PI * 2
  const y = Math.cos(Math.PI * (0.18 + (0.64 * ((index * 3) % count)) / count))
  const ringRadius = Math.sqrt(Math.max(0, 1 - y * y)) * radius
  return new THREE.Vector3(Math.cos(theta) * ringRadius, y * radius, Math.sin(theta) * ringRadius)
}

function chip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-white bg-white text-primary' : 'border-white/40 text-slate-100 hover:bg-white/10'}`
}
