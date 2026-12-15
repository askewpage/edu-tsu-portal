import { useState } from 'react'
import * as THREE from 'three'
import { bohrShells } from '../../physics/electrons'
import { useReducedMotion } from '../useReducedMotion'
import { StageView } from './StageView'
import { addNucleus, nucleusRadius } from './nucleons'

function cloudRadius(protons: number, neutrons: number, electrons: number): number {
  const core = nucleusRadius(Math.max(0, protons) + Math.max(0, neutrons))
  const shells = bohrShells(electrons)
  const outer = shells.filter((shell) => shell.count > 0).at(-1)?.n ?? 1
  return core + 0.85 + outer * 0.62
}

export function NucleusView({
  protons,
  neutrons,
  electrons,
  quiet = false,
}: {
  protons: number
  neutrons: number
  electrons: number
  quiet?: boolean
}) {
  const reduced = useReducedMotion()
  const [focus, setFocus] = useState<'atom' | 'core'>('atom')
  const [spinCamera, setSpinCamera] = useState(true)
  const core = nucleusRadius(Math.max(0, protons) + Math.max(0, neutrons))
  const cloud = cloudRadius(protons, neutrons, electrons)
  const distance = focus === 'core' ? Math.max(core * 5.5, 1.6) : cloud * 2.55
  const key = `${protons}:${neutrons}:${electrons}:${focus}`

  return (
    <div className="relative h-full w-full">
      <StageView
        label="Трёхмерное ядро и электронное облако. Левая кнопка вращает, колёсико меняет масштаб. Ядро увеличено относительно облака."
        resetKey={key}
        distance={distance}
        reduced={reduced}
        autoRotate={spinCamera}
        build={(content) => {
          const nucleus = new THREE.Group()
          nucleus.userData.spin = 0.18
          addNucleus(nucleus, protons, neutrons)
          content.add(nucleus)
          if (electrons <= 0 || focus === 'core') return
          const radius = cloudRadius(protons, neutrons, electrons)
          const haze = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 48, 32),
            new THREE.MeshStandardMaterial({
              color: 0x3b82f6,
              emissive: 0x1d4ed8,
              emissiveIntensity: 0.35,
              transparent: true,
              opacity: 0.1,
              roughness: 0.2,
              depthWrite: false,
            }),
          )
          content.add(haze)
          const shell = new THREE.Group()
          shell.userData.spin = 0.35
          const count = Math.min(electrons, 160)
          const geometry = new THREE.SphereGeometry(Math.max(0.035, 0.07 - count * 0.00025), 12, 10)
          const material = new THREE.MeshStandardMaterial({
            color: 0xdbeafe,
            emissive: 0x60a5fa,
            emissiveIntensity: 0.85,
            roughness: 0.25,
          })
          const dots = new THREE.InstancedMesh(geometry, material, count)
          const dummy = new THREE.Object3D()
          for (let index = 0; index < count; index += 1) {
            const y = count === 1 ? 0 : 1 - (2 * (index + 0.5)) / count
            const ring = Math.sqrt(Math.max(0, 1 - y * y))
            const theta = index * Math.PI * (3 - Math.sqrt(5))
            const layer = radius * (0.72 + 0.22 * ((index * 17) % 5) / 4)
            dummy.position.set(Math.cos(theta) * ring * layer, y * layer, Math.sin(theta) * ring * layer)
            dummy.updateMatrix()
            dots.setMatrixAt(index, dummy.matrix)
          }
          dots.instanceMatrix.needsUpdate = true
          shell.add(dots)
          content.add(shell)
        }}
      />
      {quiet ? null : (
        <div className="absolute top-4 right-4 z-10 flex flex-wrap justify-end gap-2">
          <button type="button" className={chip(focus === 'atom')} aria-pressed={focus === 'atom'} onClick={() => setFocus('atom')}>
            Весь атом
          </button>
          <button type="button" className={chip(focus === 'core')} aria-pressed={focus === 'core'} onClick={() => setFocus('core')}>
            Крупно ядро
          </button>
          <button type="button" className={chip(!spinCamera)} aria-pressed={!spinCamera} onClick={() => setSpinCamera((value) => !value)}>
            {spinCamera ? 'Остановить камеру' : 'Крутить камеру'}
          </button>
        </div>
      )}
      <p className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#071422] to-transparent px-4 pt-8 pb-3 text-xs text-slate-300">
        {quiet
          ? 'Красный — протон, серый — нейтрон, синие точки — электроны. Тяните, чтобы повернуть.'
          : focus === 'core'
            ? 'Каждый шар — нуклон: красный протон, серый нейтрон. Электроны в этом кадре спрятаны: в настоящем атоме они далеко снаружи.'
            : 'Синяя дымка — все электроны сразу, без деления на оболочки. Ядро увеличено, иначе его не разглядеть. Оболочки по n — в следующей лаборатории.'}
        {quiet ? null : <span className="mt-1 block text-slate-400">Тяните, чтобы повернуть. Колёсико меняет масштаб.</span>}
      </p>
    </div>
  )
}

function chip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-white bg-white text-primary' : 'border-white/40 text-slate-100 hover:bg-white/10'}`
}
