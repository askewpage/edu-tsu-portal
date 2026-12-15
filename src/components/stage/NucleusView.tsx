import { useRef, useState } from 'react'
import * as THREE from 'three'
import { bohrShells } from '../../physics/electrons'
import { useReducedMotion } from '../useReducedMotion'
import { anyId, createLiveSet, electronCloudPosition, nucleonSpecs, reconcile, settle, type LiveSet } from './liveParticles'
import { StageView } from './StageView'
import { nucleusRadius } from './nucleons'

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
  const modelRef = useRef<NucleusModel | null>(null)
  const countsRef = useRef({ protons, neutrons, electrons, focus })
  countsRef.current = { protons, neutrons, electrons, focus }
  const core = nucleusRadius(Math.max(0, protons) + Math.max(0, neutrons))
  const cloud = cloudRadius(protons, neutrons, electrons)
  const distance = focus === 'core' ? Math.max(core * 5.5, 1.6) : cloud * 2.55

  return (
    <div className="relative h-full w-full">
      <StageView
        label="Трёхмерное ядро и электронное облако. Левая кнопка вращает, колёсико меняет масштаб. Ядро увеличено относительно облака."
        resetKey="nucleus"
        frameKey={focus}
        distance={distance}
        reduced={reduced}
        autoRotate={spinCamera}
        build={(content) => {
          modelRef.current = createNucleusModel(content)
        }}
        onFrame={(frame) => {
          const model = modelRef.current
          if (!model) return
          const counts = countsRef.current
          const count = Math.min(Math.max(0, counts.electrons), 160)
          const radius = cloudRadius(counts.protons, counts.neutrons, count)
          const scale = Math.max(0.035, 0.07 - count * 0.00025)
          const specs = nucleonSpecs(counts.protons, counts.neutrons, model.nucleus)
          for (let index = 0; index < count; index += 1) {
            specs.push({
              id: `e${index}`,
              kind: 'electron',
              position: electronCloudPosition(index, count, radius),
              scale,
              parent: model.shell,
            })
          }
          const glide = settle(frame, model.particles.primed)
          reconcile(model.particles, specs, frame)
          const showCloud = counts.focus !== 'core'
          model.shell.visible = showCloud
          model.haze.visible = showCloud && (count > 0 || anyId(model.particles, 'e'))
          model.scratch.set(radius, radius, radius)
          model.haze.scale.lerp(model.scratch, glide)
          const glowRadius = nucleusRadius(Math.max(0, counts.protons) + Math.max(0, counts.neutrons)) * 1.08
          model.scratch.set(glowRadius, glowRadius, glowRadius)
          model.glow.scale.lerp(model.scratch, glide)
          model.glow.visible = counts.protons + counts.neutrons > 0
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

type NucleusModel = {
  nucleus: THREE.Group
  shell: THREE.Group
  haze: THREE.Mesh
  glow: THREE.Mesh
  particles: LiveSet
  scratch: THREE.Vector3
}

function createNucleusModel(content: THREE.Group): NucleusModel {
  const nucleus = new THREE.Group()
  nucleus.userData.spin = 0.18
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xe25b45, transparent: true, opacity: 0.08, depthWrite: false }),
  )
  nucleus.add(glow)
  content.add(nucleus)
  const shell = new THREE.Group()
  shell.userData.spin = 0.35
  content.add(shell)
  const haze = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 32),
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
  return { nucleus, shell, haze, glow, particles: createLiveSet(), scratch: new THREE.Vector3() }
}

function chip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-white bg-white text-primary' : 'border-white/40 text-slate-100 hover:bg-white/10'}`
}
