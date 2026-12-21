import { useEffect, useRef } from 'react'
import type { CloudPoint } from '../physics/orbitals'
import { useReducedMotion } from './useReducedMotion'

export function CloudCanvas({ orbitalId, points, scale, paused }: { orbitalId: string; points: CloudPoint[]; scale: number; paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const angleRef = useRef(orbitalId.endsWith("pz") ? Math.PI / 2 : 0.12)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const visible = points.slice(0, 4000)
    angleRef.current = orbitalId.endsWith("pz") ? Math.PI / 2 : 0.12
    let frame = 0
    let previous = 0
    const draw = (time = 0) => {
      const dt = previous ? Math.min((time - previous) / 1000, 0.05) : 0
      previous = time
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
      const pixels = Math.min(width, height) * 0.27 * scale
      const cos = Math.cos(angleRef.current)
      const sin = Math.sin(angleRef.current)
      context.fillStyle = '#7bbaff'
      context.globalAlpha = 0.65
      for (const point of visible) {
        const x = point.x * cos + point.z * sin
        context.fillRect(width / 2 + x * pixels, height / 2 - point.y * pixels, 2, 2)
      }
      context.globalAlpha = 1
      context.fillStyle = '#e25b45'
      context.beginPath()
      context.arc(width / 2, height / 2, 3, 0, Math.PI * 2)
      context.fill()
      if (!reduced && !paused) {
        for (let i = 0; i < visible.length * dt * 2.4; i++) {
          visible[Math.floor(Math.random() * visible.length)] = points[Math.floor(Math.random() * points.length)]
        }
        frame = requestAnimationFrame(draw)
      }
    }
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      previous = 0
      draw()
    })
    resize.observe(canvas)
    draw()
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [points, scale, reduced, paused, orbitalId])

  return <canvas ref={canvasRef} className="block h-full w-full" role="img" aria-label={`Облако орбитали ${orbitalId}`} />
}
