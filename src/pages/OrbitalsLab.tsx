import { useEffect, useMemo, useState } from 'react'
import { Kicker } from '../components/ui'
import { OrbitalView } from '../components/OrbitalView'
import { ORBITAL_CATALOG, mostProbableRadius, sampleOrbital } from '../physics/orbitals'
import { useProgress } from '../progress/ProgressContext'

export function OrbitalsLab() {
  const { openLab } = useProgress()
  const [id, setId] = useState('2pz')
  const [nuclearZ, setNuclearZ] = useState(1)
  const spec = ORBITAL_CATALOG.find((item) => item.id === id) ?? ORBITAL_CATALOG[0]
  const points = useMemo(() => sampleOrbital(spec.id, 6500, nuclearZ), [spec.id, nuclearZ])
  const radius = mostProbableRadius(spec.n, spec.l, nuclearZ)
  useEffect(() => {
    openLab('orbitals')
  }, [openLab])

  return (
    <section className="grid h-full min-h-0 grid-cols-[320px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-r border-border px-6 py-6">
        <Kicker>Лаборатория орбиталей</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Плотность, не траектория</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Показана область, где |ψ|² не ниже 12% своего максимума. Цвет — знак действительной ψ. Ядро — метка, не в масштабе.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {ORBITAL_CATALOG.map((orbital) => (
            <button
              key={orbital.id}
              type="button"
              aria-pressed={orbital.id === spec.id}
              onClick={() => setId(orbital.id)}
              className={`h-10 border text-sm ${orbital.id === spec.id ? 'border-primary bg-primary text-on-primary' : 'border-border hover:bg-muted'}`}
            >
              {orbital.label}
            </button>
          ))}
        </div>
        <label className="mt-5 block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="nuclear-z">
          Заряд ядра Z = {nuclearZ}
        </label>
        <input id="nuclear-z" className="mt-2 w-full accent-primary" type="range" min={1} max={8} value={nuclearZ} onChange={(event) => setNuclearZ(Number(event.target.value))} />
        <p className="mt-4 text-sm">{spec.note}</p>
        <p className="mt-3 text-sm">
          Наиболее вероятный радиус по r²R²: {radius.toFixed(2)} a₀. При Z = 1 у 1s он равен 1 a₀, а среднее расстояние ⟨r⟩ — 1,5 a₀.
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          n = {spec.n}, l = {spec.l}. Радиальных узлов: {spec.n - spec.l - 1}. Угловых узловых поверхностей: {spec.l}. Вращение и масштаб — правой кнопкой и колёсиком, либо жестами трекпада.
        </p>
        <ul className="mt-4 text-xs text-muted-foreground">
          <li>Синий — положительная доля ψ</li>
          <li>Янтарный — отрицательная доля ψ</li>
        </ul>
      </div>
      <div className="relative min-h-0 overflow-hidden bg-viewport">
        <OrbitalView points={points} n={spec.n} />
      </div>
    </section>
  )
}
