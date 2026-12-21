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
    <figure className="flex h-full flex-col bg-card px-3 py-2">
      <figcaption className="text-sm text-primary">Вероятность на разных расстояниях от ядра</figcaption>
      <svg
        viewBox="0 22 640 116"
        preserveAspectRatio="none"
        className="min-h-0 w-full flex-1"
        role="img"
        aria-label={`Наиболее вероятное расстояние ${(probable * 52.9177).toFixed(1)} пм`}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const x = ((event.clientX - rect.left) / rect.width) * 640
          setHover(((x - 44) / 560) * rMax)
        }}
        onPointerLeave={() => setHover(null)}
      >
      <line x1="44" y1="132" x2="604" y2="132" stroke="#e4e7eb" />
      <line x1="44" y1="28" x2="44" y2="132" stroke="#e4e7eb" />
      <path d={path} fill="none" stroke="#1e3a5f" strokeWidth="2" />
      <line x1={xOf(probable)} y1="28" x2={xOf(probable)} y2="132" stroke="#059669" strokeDasharray="3 3" />
      <line x1={xOf(reading)} y1="28" x2={xOf(reading)} y2="132" stroke="#2563eb" />
      <circle cx={xOf(reading)} cy={yOf(nearest?.density ?? 0)} r="3.5" fill="#2563eb" />
      </svg>
      <div className="flex flex-wrap justify-between gap-x-3 text-xs tabular-nums text-muted-foreground">
        <span>r = {(reading * 52.9177).toFixed(1)} пм · {Math.round((nearest?.density ?? 0) * 100)}% максимума</span>
        <span>Пик при {(probable * 52.9177).toFixed(1)} пм</span>
      </div>
    </figure>
  )
}
