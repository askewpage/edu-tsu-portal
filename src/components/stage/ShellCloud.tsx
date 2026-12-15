import { useState } from 'react'
import * as THREE from 'three'
import { bohrShells, configuration, principalShells } from '../../physics/electrons'
import { useReducedMotion } from '../useReducedMotion'
import { StageView } from './StageView'
import { addNucleus, nucleusRadius } from './nucleons'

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
        resetKey={`${z}:${neutrons}:${electrons}:${mode}`}
        distance={outer * 2.35}
        reduced={reduced}
        autoRotate={spinCamera}
        build={(content) => {
          const nucleus = new THREE.Group()
          nucleus.userData.spin = 0.12
          addNucleus(nucleus, z, neutrons)
          content.add(nucleus)
          const grouped = new Map<number, ElectronDot[]>()
          for (const dot of dots) {
            const list = grouped.get(dot.n) ?? []
            list.push(dot)
            grouped.set(dot.n, list)
          }
          for (const [n, members] of grouped) {
            const radius = shellRadius(n, core, maxN)
            const mismatch = (bohr.get(n) ?? 0) !== (quantum.get(n) ?? 0)
            const shell = new THREE.Group()
            shell.userData.spin = 0.22 + n * 0.045
            const ring = wireSphere(radius, mismatch ? 0xfbbf24 : 0x9fb0c3, mismatch ? 0.7 : 0.32)
            shell.add(ring)
            const dotRadius = Math.max(0.04, Math.min(0.09, 1.4 / Math.sqrt(members.length + 2)))
            const meshes = new Map<number, THREE.InstancedMesh>()
            const cursors = new Map<number, number>()
            for (const member of members) {
              const existing = meshes.get(member.color)
              if (existing) continue
              const count = members.filter((item) => item.color === member.color).length
              const material = new THREE.MeshStandardMaterial({
                color: member.color,
                emissive: member.color,
                emissiveIntensity: 0.55,
                roughness: 0.28,
              })
              meshes.set(member.color, new THREE.InstancedMesh(new THREE.SphereGeometry(dotRadius, 12, 10), material, count))
              cursors.set(member.color, 0)
            }
            members.forEach((member, index) => {
              const mesh = meshes.get(member.color)
              const cursor = cursors.get(member.color) ?? 0
              if (!mesh) return
              const wedge = members.length === 1 ? 0 : (index + 0.5) / members.length
              const theta = wedge * Math.PI * 2
              const y = Math.cos(Math.PI * (0.18 + 0.64 * ((index * 3) % members.length) / members.length))
              const ringRadius = Math.sqrt(Math.max(0, 1 - y * y)) * radius
              const dummy = new THREE.Object3D()
              dummy.position.set(Math.cos(theta) * ringRadius, y * radius, Math.sin(theta) * ringRadius)
              dummy.updateMatrix()
              mesh.setMatrixAt(cursor, dummy.matrix)
              cursors.set(member.color, cursor + 1)
            })
            for (const mesh of meshes.values()) {
              mesh.instanceMatrix.needsUpdate = true
              shell.add(mesh)
            }
            content.add(shell)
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

function wireSphere(radius: number, color: number, opacity: number) {
  const group = new THREE.Group()
  for (let turn = 0; turn < 3; turn += 1) {
    const points: THREE.Vector3[] = []
    for (let step = 0; step <= 96; step += 1) {
      const angle = (step / 96) * Math.PI * 2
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
