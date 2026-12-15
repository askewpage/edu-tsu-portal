import { useEffect, useMemo, useRef } from 'react'
import { ORBITAL_CATALOG, sampleOrbital } from '../physics/orbitals'
import { useReducedMotion } from './useReducedMotion'

export function CloudCanvas({ orbitalId, fraction, nuclearZ, paused }: { orbitalId: string; fraction: number; nuclearZ: number; paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const angleRef = useRef(0.7)
  const reduced = useReducedMotion()
  const spec = ORBITAL_CATALOG.find((item) => item.id === orbitalId) ?? ORBITAL_CATALOG[0]
  const points = useMemo(() => sampleOrbital(spec.id, 2800, nuclearZ, fraction), [spec.id, nuclearZ, fraction])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return
    let frame = 0
    let running = true
    const rMax = points.reduce((radius, p) => Math.max(radius, Math.hypot(p.x, p.y, p.z)), 0.01)

    const draw = () => {
      if (!running) return
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const pixelWidth = Math.max(1, Math.floor(width * ratio))
      const pixelHeight = Math.max(1, Math.floor(height * ratio))
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      const scale = (Math.min(width, height) * 0.42) / rMax
      const cos = Math.cos(angleRef.current)
      const sin = Math.sin(angleRef.current)
      for (const point of points) {
        const x = point.x * cos + point.z * sin
        const z = -point.x * sin + point.z * cos
        const depth = z / rMax
        context.globalAlpha = Math.min(0.9, 0.35 + (depth + 1) * 0.26)
        context.fillStyle = point.sign > 0 ? '#60a5fa' : '#fbbf24'
        context.fillRect(width / 2 + x * scale, height / 2 - point.y * scale, 1.7, 1.7)
      }
      context.globalAlpha = 1
      if (!reduced && !paused) {
        angleRef.current += 0.0035
        frame = requestAnimationFrame(draw)
      }
    }
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      draw()
    })
    resize.observe(canvas)
    draw()
    return () => {
      resize.disconnect()
      running = false
      cancelAnimationFrame(frame)
    }
  }, [points, reduced, paused])

  return <div className="relative h-full w-full">
    <canvas ref={canvasRef} className="block h-full w-full" role="img" aria-label={`Облако орбитали ${spec.label}. ${spec.note}`} />

  </div>
}
