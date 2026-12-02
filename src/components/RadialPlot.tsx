import { useMemo, useState } from 'react'
import { mostProbableRadius, radialProfile } from '../physics/orbitals'

export function RadialPlot({ n, l, nuclearZ }: { n: number; l: number; nuclearZ: number }) {
  const samples = useMemo(() => radialProfile(n, l, nuclearZ, 220), [n, l, nuclearZ])
  const probable = mostProbableRadius(n, l, nuclearZ)
  const rMax = samples[samples.length - 1]?.r ?? 1
  const [hover, setHover] = useState<number | null>(null)
  const xOf = (r: number) => 44 + (r / rMax) * 560
  const yOf = (density: number) => 132 - density * 104
  const path = samples
    .map((sample, index) => `${index === 0 ? 'M' : 'L'}${xOf(sample.r).toFixed(2)},${yOf(sample.density).toFixed(2)}`)
    .join(' ')
  const reading = hover === null ? probable : Math.min(Math.max(hover, 0), rMax)
  const nearest = samples.reduce((best, sample) => (Math.abs(sample.r - reading) < Math.abs(best.r - reading) ? sample : best), samples[0])

  return (
    <svg
      viewBox="0 0 640 168"
      className="h-full w-full bg-card"
      role="img"
      aria-label="Радиальная плотность вероятности r в квадрате R в квадрате"
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const x = ((event.clientX - rect.left) / rect.width) * 640
        setHover(((x - 44) / 560) * rMax)
      }}
      onMouseLeave={() => setHover(null)}
    >
      <text x="44" y="16" fill="#475569" fontSize="11" fontFamily="Roboto Mono, monospace">
        r²R², нормировано на максимум
      </text>
      <line x1="44" y1="132" x2="604" y2="132" stroke="#e4e7eb" />
      <line x1="44" y1="28" x2="44" y2="132" stroke="#e4e7eb" />
      <path d={path} fill="none" stroke="#1e3a5f" strokeWidth="2" />
      <line x1={xOf(probable)} y1="28" x2={xOf(probable)} y2="132" stroke="#059669" strokeDasharray="3 3" />
      <line x1={xOf(reading)} y1="28" x2={xOf(reading)} y2="132" stroke="#2563eb" />
      <circle cx={xOf(reading)} cy={yOf(nearest?.density ?? 0)} r="3.5" fill="#2563eb" />
      <text x="44" y="154" fill="#0f172a" fontSize="12" fontFamily="Roboto Mono, monospace">
        r = {reading.toFixed(2)} a₀ · r²R² = {(nearest?.density ?? 0).toFixed(2)} от максимума
      </text>
      <text x="430" y="154" fill="#059669" fontSize="12" fontFamily="Roboto Mono, monospace">
        r_mp = {probable.toFixed(2)} a₀
      </text>
    </svg>
  )
}
