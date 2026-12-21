import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { ORBITAL_CATALOG, sampleOrbital } from '../physics/orbitals'
import { StageView } from './stage/StageView'
import { SceneFrame } from './stage/SceneFrame'
import { createPointCloud } from './stage/pointCloud'
import { useReducedMotion } from './useReducedMotion'
import { CloudCanvas } from './CloudCanvas'

export function OrbitalView({ orbitalId, nuclearZ = 1 }: { orbitalId: string; nuclearZ?: number }) {
  const spec = ORBITAL_CATALOG.find(item => item.id === orbitalId) ?? ORBITAL_CATALOG[0]
  const [moving, setMoving] = useState(true)
  const reduced = useReducedMotion()
  const points = useMemo(() => sampleOrbital(spec.id, 14000, nuclearZ), [spec.id, nuclearZ])
  const scale = 0.72 / (spec.n * spec.n)
  const cloudRef = useRef<ReturnType<typeof createPointCloud> | null>(null)
  return (
    <SceneFrame controls={<>
      <span className="mr-auto px-2 font-mono text-sm text-slate-200">{spec.label}</span>
      {!reduced && <button type="button" aria-pressed={!moving} onClick={() => setMoving(!moving)}>{moving ? 'Пауза' : 'Продолжить'}</button>}
    </>}>
      <StageView label={`Электронное облако ${spec.label}. Густота точек показывает вероятность обнаружения электрона. ${spec.note}`}
        distance={5.2} viewpoint={spec.id.endsWith("pz") ? [1, 0.24, 0.12] : spec.id === "2px" ? [0.12, 0.24, 1] : undefined} frameKey={spec.id} resetKey={`${spec.id}/${nuclearZ}`}
        reduced={reduced} autoRotate={false}
        fallback={<CloudCanvas orbitalId={spec.id} points={points} scale={scale} paused={!moving} />}
        build={group => {
          const cloud = createPointCloud(points, scale, 0x7bbaff, 0.026, 0.78)
          cloudRef.current = cloud
          group.add(cloud.cloud)
          group.add(new THREE.AxesHelper(0.9))
          group.add(new THREE.Mesh(new THREE.SphereGeometry(0.029, 16, 12), new THREE.MeshStandardMaterial({ color: 0xe25b45 })))
        }}
        onFrame={frame => { if (!frame.reduced && moving) cloudRef.current?.animate(frame.dt) }}
      />
    </SceneFrame>
  )
}
