import * as THREE from 'three'

const GOLDEN = Math.PI * (3 - Math.sqrt(5))

export function nucleonKinds(protons: number, neutrons: number): boolean[] {
  const protonCount = Math.max(0, Math.floor(protons))
  const neutronCount = Math.max(0, Math.floor(neutrons))
  const count = protonCount + neutronCount
  const kinds: boolean[] = []
  let balance = 0
  for (let index = 0; index < count; index += 1) {
    balance += protonCount
    if (balance >= count) {
      kinds.push(true)
      balance -= count
    } else kinds.push(false)
  }
  return kinds
}

/** Схематический шар жидкой капли. Координаты не являются кристаллом ядра. */
export function nucleonPosition(index: number, count: number, radius: number): THREE.Vector3 {
  if (count <= 1) return new THREE.Vector3()
  const layer = Math.cbrt((index + 0.5) / count)
  const y = 1 - (2 * (index + 0.5)) / count
  const ring = Math.sqrt(Math.max(0, 1 - y * y))
  const theta = GOLDEN * index
  return new THREE.Vector3(Math.cos(theta) * ring * layer, y * layer, Math.sin(theta) * ring * layer).multiplyScalar(radius)
}

export function nucleusRadius(count: number): number {
  if (count <= 0) return 0.16
  return 0.12 * 1.65 * Math.cbrt(count)
}

export function nucleonDot(count: number, radius: number): number {
  if (count <= 0) return 0.08
  return Math.max(0.045, Math.min(0.12, (radius / Math.cbrt(count)) * 0.72))
}

export function addNucleus(content: THREE.Group, protons: number, neutrons: number): number {
  const kinds = nucleonKinds(protons, neutrons)
  const radius = nucleusRadius(kinds.length)
  if (kinds.length === 0) return radius
  const dot = nucleonDot(kinds.length, radius)
  const dummy = new THREE.Object3D()
  const protonCount = kinds.filter(Boolean).length
  const neutronCount = kinds.length - protonCount
  const place = (proton: boolean, material: THREE.MeshStandardMaterial, count: number) => {
    if (count <= 0) return
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(dot, 22, 16), material, count)
    let cursor = 0
    kinds.forEach((kind, index) => {
      if (kind !== proton) return
      dummy.position.copy(nucleonPosition(index, kinds.length, radius))
      dummy.updateMatrix()
      mesh.setMatrixAt(cursor, dummy.matrix)
      cursor += 1
    })
    mesh.instanceMatrix.needsUpdate = true
    content.add(mesh)
  }
  place(
    true,
    new THREE.MeshStandardMaterial({
      color: 0xe25b45,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.45,
      roughness: 0.38,
      metalness: 0.08,
    }),
    protonCount,
  )
  place(
    false,
    new THREE.MeshStandardMaterial({
      color: 0xc5d0dc,
      emissive: 0x1e293b,
      emissiveIntensity: 0.18,
      roughness: 0.5,
      metalness: 0.04,
    }),
    neutronCount,
  )
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.08, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xe25b45, transparent: true, opacity: 0.08, depthWrite: false }),
  )
  content.add(glow)
  return radius
}
