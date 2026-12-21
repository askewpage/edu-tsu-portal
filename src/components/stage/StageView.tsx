import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export type StageFrame = {
  time: number
  dt: number
  reduced: boolean
}

type StageApi = {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  controls: OrbitControls
  content: THREE.Group
}

function disposeTree(object: THREE.Object3D) {
  object.traverse((node) => {
    const mesh = node as THREE.Mesh
    mesh.geometry?.dispose()
    const material = mesh.material as THREE.Material | THREE.Material[] | undefined
    if (Array.isArray(material)) material.forEach((item) => item.dispose())
    else material?.dispose()
  })
}

function clearGroup(group: THREE.Group) {
  for (const child of [...group.children]) {
    group.remove(child)
    disposeTree(child)
  }
}

export function StageView({
  label,
  resetKey,
  frameKey,
  distance,
  viewpoint,
  reduced,
  autoRotate,
  build,
  onFrame,
  fallback,
}: {
  label: string
  resetKey: string
  /** Смена этого ключа заново ставит камеру. Пересборка модели сама по себе зум не трогает. */
  frameKey?: string
  distance: number
  viewpoint?: [number, number, number]
  reduced: boolean
  autoRotate: boolean
  build: (content: THREE.Group) => void
  fallback?: ReactNode
  onFrame?: (frame: StageFrame) => void
}) {
  const [unavailable, setUnavailable] = useState(false)
  const hostRef = useRef<HTMLDivElement>(null)
  const api = useRef<StageApi | null>(null)
  const buildRef = useRef(build)
  const frameRef = useRef(onFrame)
  const reducedRef = useRef(reduced)
  const rotateRef = useRef(autoRotate)
  const distanceRef = useRef(distance)
  const viewpointRef = useRef(viewpoint)
  const viewKey = frameKey ?? resetKey
  buildRef.current = build
  frameRef.current = onFrame
  reducedRef.current = reduced
  rotateRef.current = autoRotate
  distanceRef.current = distance
  viewpointRef.current = viewpoint

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    } catch {
      setUnavailable(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x071422, 1)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.domElement.style.touchAction = 'none'
    renderer.domElement.style.cursor = 'grab'
    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0x071422, 46, 140)
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 200)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.rotateSpeed = 0.72
    controls.zoomSpeed = 0.85
    controls.autoRotateSpeed = 0.55
    controls.addEventListener('start', () => {
      renderer.domElement.style.cursor = 'grabbing'
    })
    controls.addEventListener('end', () => {
      renderer.domElement.style.cursor = 'grab'
    })
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x102033, 0.95))
    const key = new THREE.DirectionalLight(0xfff7ed, 1.7)
    key.position.set(6, 8, 5)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0x93c5fd, 0.55)
    fill.position.set(-7, -2, -4)
    scene.add(fill)
    const content = new THREE.Group()
    scene.add(content)
    host.appendChild(renderer.domElement)
    api.current = { renderer, scene, camera, controls, content }

    const resize = () => {
      const width = host.clientWidth || 1
      const height = host.clientHeight || 1
      renderer.setSize(width, height, false)
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      camera.aspect = width / height
      camera.zoom = Math.min(1, camera.aspect)
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    const clock = new THREE.Clock()
    let frame = 0
    const animate = () => {
      const dt = Math.min(0.05, clock.getDelta())
      const time = clock.elapsedTime
      const calm = reducedRef.current
      const spinning = rotateRef.current && !calm
      if (spinning) {
        content.traverse((node) => {
          const speed = node.userData.spin as number | undefined
          if (speed) node.rotation.y += dt * speed
        })
      } else if (controls.autoRotate) {
        // С демпфированием остаток поворота копится, пока автоповорот включён,
        // и после выключения камера ещё долго докручивается.
        const leftover = (controls as OrbitControls & { _sphericalDelta?: { set: (radius: number, phi: number, theta: number) => void } })._sphericalDelta
        leftover?.set(0, 0, 0)
      }
      frameRef.current?.({ time, dt, reduced: calm })
      controls.autoRotate = spinning
      controls.update()
      renderer.render(scene, camera)
      frame = requestAnimationFrame(animate)
    }
    animate()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      clearGroup(content)
      controls.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      api.current = null
    }
  }, [])

  useEffect(() => {
    const stage = api.current
    if (!stage) return
    clearGroup(stage.content)
    buildRef.current(stage.content)
    return () => {
      if (api.current) clearGroup(api.current.content)
    }
  }, [resetKey])

  useEffect(() => {
    const stage = api.current
    if (!stage) return
    const span = Math.max(distanceRef.current, 1.4)
    const [x, y, z] = viewpointRef.current ?? [0.78, 0.42, 0.7]
    stage.camera.position.set(span * x, span * y, span * z)
    stage.camera.near = Math.max(0.02, span / 90)
    stage.camera.far = span * 14
    stage.camera.updateProjectionMatrix()
    stage.controls.target.set(0, 0, 0)
    stage.controls.minDistance = span * 0.18
    stage.controls.maxDistance = span * 3.4
    stage.controls.update()
  }, [viewKey])

  return <div ref={hostRef} className="absolute inset-0 grid place-items-center" role="img" aria-label={label}>{unavailable && (fallback ?? <span className="px-4 text-center text-sm text-slate-300">Для 3D-модели требуется WebGL 2.</span>)}</div>
}
