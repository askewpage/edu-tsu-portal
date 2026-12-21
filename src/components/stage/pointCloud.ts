import * as THREE from 'three'
import type { CloudPoint } from '../../physics/orbitals'

export function createPointCloud(points: CloudPoint[], scale: number, color: number, size: number, opacity: number) {
  const count = Math.floor(points.length / 2)
  const positions = new Float32Array(count * 3)
  const geometry = new THREE.BufferGeometry()
  const attribute = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('position', attribute)
  const material = new THREE.PointsMaterial({
    color, size, transparent: true, opacity, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
  })
  const cloud = new THREE.Points(geometry, material)
  cloud.frustumCulled = false
  function place(index: number, point: CloudPoint) {
    attribute.setXYZ(index, point.x * scale, point.y * scale, point.z * scale)
  }
  for (let i = 0; i < count; i++) place(i, points[i])
  return {
    cloud,
    animate(dt: number) {
      // Independent new samples, not paths between successive observations.
      const changes = Math.min(count, Math.ceil(count * dt * 2.4))
      for (let i = 0; i < changes; i++) {
        place(Math.floor(Math.random() * count), points[Math.floor(Math.random() * points.length)])
      }
      attribute.needsUpdate = true
    },
  }
}
