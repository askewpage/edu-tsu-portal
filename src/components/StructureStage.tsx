import { useEffect, useState } from 'react'
import { useReducedMotion } from './useReducedMotion'
import type { Subshell } from '../physics/electrons'

const SUBSHELL_COLOR = ['#2563eb', '#059669', '#d97706', '#7c3aed']
const SHELL_COLOR = ['#7aa2ff', '#38bdf8', '#2dd4bf', '#818cf8', '#c084fc', '#fb7185', '#fb923c']

export function StructureStage({
  fills,
  bySubshell,
  running,
}: {
  fills: Subshell[]
  bySubshell: boolean
  running: boolean
}) {
  const reduced = useReducedMotion()
  const [angle, setAngle] = useState(0)
  const active = running && !reduced

  useEffect(() => {
    if (!active) return
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now
      setAngle((value) => (value + dt * 0.03) % 360)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [active])

  const grouped = new Map<number, Subshell[]>()
  for (const fill of fills) {
    if (fill.electrons <= 0) continue
    const list = grouped.get(fill.n) ?? []
    list.push(fill)
    grouped.set(fill.n, list)
  }
  const shells = [...grouped.keys()].sort((a, b) => a - b)
  const maxN = shells[shells.length - 1] ?? 1
  const cx = 320
  const cy = 320

  return (
    <svg viewBox="0 0 640 640" className="h-full w-full bg-viewport" role="img" aria-label="Электроны по главному квантовому числу. Кольца не являются орбитами.">
      <rect width="640" height="640" fill="#071422" />
      {shells.map((n) => {
        const radius = 48 + (n / maxN) * 250
        const members = grouped.get(n) ?? []
        const total = members.reduce((sum, item) => sum + item.electrons, 0)
        const dot = Math.max(3.2, Math.min(8, (2 * Math.PI * radius) / Math.max(total, 1) / 2.4))
        const dots: { key: string; theta: number; color: string }[] = []
        let cursor = 0
        for (const member of members) {
          for (let index = 0; index < member.electrons; index += 1) {
            dots.push({
              key: `${member.id}-${index}`,
              theta: (Math.PI * 2 * (cursor + index)) / total - Math.PI / 2,
              color: bySubshell ? SUBSHELL_COLOR[member.l] : SHELL_COLOR[(n - 1) % SHELL_COLOR.length],
            })
          }
          cursor += member.electrons
        }
        return (
          <g key={n} transform={`rotate(${angle * (0.25 + n * 0.1)} ${cx} ${cy})`}>
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#9fb0c3" strokeOpacity="0.45" />
            {dots.map((item) => (
              <circle
                key={item.key}
                cx={cx + radius * Math.cos(item.theta)}
                cy={cy + radius * Math.sin(item.theta)}
                r={dot}
                fill={item.color}
              />
            ))}
          </g>
        )
      })}
      <circle cx={cx} cy={cy} r="5" fill="#e25b45" />
    </svg>
  )
}
