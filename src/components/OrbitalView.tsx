import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { CloudPoint } from '../physics/orbitals'

type ViewApi = {
  geometry: THREE.BufferGeometry
  camera: THREE.PerspectiveCamera
  controls: OrbitControls
  axes: THREE.AxesHelper
  nucleus: THREE.Mesh
}

function paint(api: ViewApi, points: CloudPoint[], resetCamera: boolean) {
  const { geometry, camera, controls, axes, nucleus } = api
  const positions = new Float32Array(Math.max(points.length, 1) * 3)
  const colors = new Float32Array(Math.max(points.length, 1) * 3)
  points.forEach((point, index) => {
    positions[index * 3] = point.x
    positions[index * 3 + 1] = point.y
    positions[index * 3 + 2] = point.z
    const color = point.sign > 0 ? [0.145, 0.388, 0.922] : [0.851, 0.467, 0.024]
    colors[index * 3] = color[0]
    colors[index * 3 + 1] = color[1]
    colors[index * 3 + 2] = color[2]
  })
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setDrawRange(0, points.length)
  geometry.computeBoundingSphere()
  const radius = Math.max(geometry.boundingSphere?.radius ?? 4, 0.5)
  axes.scale.setScalar(radius / 2.2)
  nucleus.scale.setScalar((radius * 0.02) / 0.08)
  if (!resetCamera) return
  const distance = radius * 4.4
  camera.position.set(distance * 0.9, distance * 0.42, distance * 0.5)
  camera.near = distance / 80
  camera.far = distance * 8
  camera.updateProjectionMatrix()
  controls.target.set(0, 0, 0)
  controls.update()
}

export function OrbitalView({ points, viewKey }: { points: CloudPoint[]; viewKey: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const api = useRef<ViewApi | null>(null)
  const pointsRef = useRef(points)
  pointsRef.current = points

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 500)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 18), new THREE.MeshBasicMaterial({ color: 0xe25b45 }))
    const axes = new THREE.AxesHelper(0.7)
    scene.add(nucleus)
    scene.add(axes)
    const geometry = new THREE.BufferGeometry()
    const material = new THREE.PointsMaterial({ size: 1.7, vertexColors: true, sizeAttenuation: false })
    scene.add(new THREE.Points(geometry, material))
    host.appendChild(renderer.domElement)
    api.current = { geometry, camera, controls, axes, nucleus }
    paint(api.current, pointsRef.current, true)

    const resize = () => {
      const width = host.clientWidth || 1
      const height = host.clientHeight || 1
      renderer.setSize(width, height, false)
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    let frame = 0
    const animate = () => {
      controls.update()
      renderer.render(scene, camera)
      frame = requestAnimationFrame(animate)
    }
    animate()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.dispose()
      geometry.dispose()
      material.dispose()
      nucleus.geometry.dispose()
      ;(nucleus.material as THREE.Material).dispose()
      axes.geometry.dispose()
      const axesMaterial = axes.material
      if (Array.isArray(axesMaterial)) axesMaterial.forEach((item) => item.dispose())
      else axesMaterial.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      api.current = null
    }
  }, [])

  useEffect(() => {
    if (!api.current) return
    paint(api.current, pointsRef.current, true)
  }, [viewKey])

  useEffect(() => {
    if (!api.current) return
    paint(api.current, points, false)
  }, [points])

  return <div ref={hostRef} className="absolute inset-0" role="img" aria-label="Трёхмерное облако орбитали выше порога плотности. Левая кнопка вращает, колёсико меняет масштаб." />
}
