import { useRef, useState } from 'react'
import * as THREE from 'three'
import { SUBSHELLS, configuration, type Subshell } from '../../physics/electrons'
import { sampleSubshell } from '../../physics/orbitals'
import { hundBoxes, splitCore } from '../../physics/structure'
import { useReducedMotion } from '../useReducedMotion'
import { SceneFrame } from './SceneFrame'
import { StageView } from './StageView'
import { createPointCloud } from './pointCloud'

const COLORS = [0x60a5fa, 0x34d399, 0xfbbf24, 0xc084fc]
const SHAPES = [
  ['1s'],
  ['2px', '2py', '2pz'],
  ['3dz2', '3dx2y2', '3dxy', '3dxz', '3dyz'],
  Array<string>(7).fill('spherical'),
]

type AnimatedCloud = ReturnType<typeof createPointCloud>

function addSubshell(content: THREE.Group, fill: Subshell, clouds: AnimatedCloud[], faded: boolean, size: number) {
  const capacity = SUBSHELLS.find(item => item.id === fill.id)?.capacity ?? fill.electrons
  const boxes = hundBoxes(fill.electrons, capacity)
  boxes.forEach((box, index) => {
    const electrons = Number(box.up) + Number(box.down)
    if (!electrons) return
    const points = sampleSubshell(fill.n, fill.l, SHAPES[fill.l][index], (faded ? 450 : 1000) * electrons)
    const cloud = createPointCloud(points, 0.13, COLORS[fill.l], size, faded ? 0.28 : 0.77)
    clouds.push(cloud)
    content.add(cloud.cloud)
  })
}

export function StructureCloud({ z, preview = false }: { z: number; preview?: boolean }) {
  const reduced = useReducedMotion()
  const [scope, setScope] = useState<'valence' | 'all'>('valence')
  const [moving, setMoving] = useState(true)
  const clouds = useRef<AnimatedCloud[]>([])
  const fills = configuration(z, z).fills
  const parts = splitCore(fills)
  const detailed = scope === 'all' ? fills : parts.valence
  const outerN = detailed.reduce((max, item) => Math.max(max, item.n), 1)
  const distance = Math.max(1.4, outerN * outerN * 0.95)
  const hasF = detailed.some(item => item.l === 3 && item.electrons > 0)

  return (
    <SceneFrame controls={!preview && <>
      <button type="button" className={chip(scope === 'valence')} aria-pressed={scope === 'valence'} onClick={() => setScope('valence')}>Валентные</button>
      <button type="button" className={chip(scope === 'all')} aria-pressed={scope === 'all'} onClick={() => setScope('all')}>Все оболочки</button>
      {!reduced && <button type="button" aria-pressed={!moving} onClick={() => setMoving(value => !value)}>{moving ? 'Пауза' : 'Продолжить'}</button>}
    </>}>
      <StageView
        label="Электронные облака занятых орбиталей. Синий — s, зелёный — p, янтарный — d, фиолетовый — f."
        resetKey={`${z}:${scope}`}
        distance={distance}
        reduced={reduced}
        autoRotate={moving}
        build={content => {
          clouds.current = []
          const core = new THREE.Mesh(
            new THREE.SphereGeometry(distance * 0.009, 24, 18),
            new THREE.MeshStandardMaterial({ color: 0xe25b45, emissive: 0x7f1d1d, emissiveIntensity: 0.6, roughness: 0.35 }),
          )
          content.add(core)
          const valenceIds = new Set(parts.valence.map(item => item.id))
          for (const fill of fills) {
            if (fill.electrons <= 0) continue
            const faded = !valenceIds.has(fill.id)
            if (scope === 'valence' && faded) continue
            addSubshell(content, fill, clouds.current, faded, distance * 0.007)
          }
        }}
        onFrame={frame => {
          if (!frame.reduced && moving) for (const cloud of clouds.current) cloud.animate(frame.dt)
        }}
      />
      {!preview && <p className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#071422] to-transparent px-4 pt-12 pb-3 text-xs text-slate-300">
        Синий — s, зелёный — p, янтарный — d, фиолетовый — f. Красная точка в центре — ядро.
        {hasF ? ' f-орбитали показаны общим облаком.' : ''}
        <span className="mt-1 block text-slate-400">Точки показывают возможные положения электронов. Формы и размеры орбиталей в многоэлектронном атоме приближённые. Тяните, чтобы повернуть.</span>
      </p>}
    </SceneFrame>
  )
}

function chip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-white bg-white text-primary' : 'border-white/40 text-slate-100 hover:bg-white/10'}`
}
