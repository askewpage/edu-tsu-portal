import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js'
import { ORBITAL_CATALOG, radialWave, waveValue, type OrbitalSpec } from '../physics/orbitals'
import { StageView } from './stage/StageView'
import { SceneFrame } from './stage/SceneFrame'
import { useReducedMotion } from './useReducedMotion'
import { CloudCanvas } from './CloudCanvas'

// All real harmonics in the catalog have an angular factor independent of r.
// The outermost radial crossing therefore bounds both signs of the surface.
function outerRadius(spec: OrbitalSpec, fraction: number) {
  const step = spec.n ** 2 / 160
  const samples = Array.from({ length: 1281 }, (_, i) => Math.abs(radialWave(spec.n, spec.l, i * step)))
  const threshold = Math.max(...samples) * Math.sqrt(fraction)
  let last = samples.length - 1
  while (last > 0 && samples[last] < threshold) last--
  return (last + 1) * step
}

function buildSurfaces(group: THREE.Group, spec: OrbitalSpec, fraction: number, extent: number, scale: number) {
  const size = 48
  const field = new Float32Array(size ** 3)
  const step = 2 * extent / size
  let peak = 0
  for (let z = 0; z < size; z++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const psi = waveValue(spec.id, spec.n, spec.l, x * step - extent, y * step - extent, z * step - extent)
        field[x + size * (y + size * z)] = psi
        peak = Math.max(peak, Math.abs(psi))
      }
    }
  }
  for (const sign of [1, -1]) {
    const material = new THREE.MeshStandardMaterial({
      color: sign > 0 ? 0x448df2 : 0xf5ab46,
      roughness: 0.38, metalness: 0.08, transparent: true, opacity: 0.86,
    })
    const surface = new MarchingCubes(size, material, false, false, 18000)
    for (let i = 0; i < field.length; i++) surface.field[i] = sign * field[i]
    surface.isolation = peak * Math.sqrt(fraction)
    surface.update()
    surface.scale.setScalar(scale)
    group.add(surface)
  }
  group.add(new THREE.AxesHelper(scale * 0.72))
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), new THREE.MeshStandardMaterial({ color: 0xe25b45 }))
  group.add(nucleus)
}

export function OrbitalView({ orbitalId, nuclearZ = 1, fraction = 0.12 }: { orbitalId: string; nuclearZ?: number; fraction?: number }) {
  const spec = ORBITAL_CATALOG.find(item => item.id === orbitalId) ?? ORBITAL_CATALOG[0]
  const [rotate, setRotate] = useState(true)
  const reduced = useReducedMotion()
  const reference = useMemo(() => outerRadius(spec, 0.12), [spec])
  const extent = useMemo(() => outerRadius(spec, fraction) * 1.16, [spec, fraction])
  return (
    <SceneFrame controls={<>
      <span className="mr-auto px-2 font-mono text-sm text-slate-200">{spec.label}</span>
      {!reduced && <button type="button" aria-pressed={!rotate} onClick={() => setRotate(!rotate)}>{rotate ? 'Пауза' : 'Вращать'}</button>}
    </>}>
      <StageView label={`Орбиталь ${spec.label}. Поверхность равной плотности, порог ${Math.round(fraction * 100)}%. ${spec.note}`}
        distance={3.5} frameKey={spec.id} resetKey={`${spec.id}/${nuclearZ}/${fraction}`}
        reduced={reduced} autoRotate={rotate}
        fallback={<CloudCanvas orbitalId={orbitalId} fraction={fraction} nuclearZ={nuclearZ} paused={!rotate} />}
        build={group => buildSurfaces(group, spec, fraction, extent, extent / reference / nuclearZ)}
      />
    </SceneFrame>
  )
}
