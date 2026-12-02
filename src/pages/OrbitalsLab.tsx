import { useEffect, useMemo, useState } from 'react'
import { RadialPlot } from '../components/RadialPlot'
import { LabFlow } from '../components/StudyFlow'
import { Kicker } from '../components/ui'
import { OrbitalView } from '../components/OrbitalView'
import { ORBITAL_CATALOG, mostProbableRadius, sampleOrbital } from '../physics/orbitals'
import { useProgress } from '../progress/ProgressContext'

export function OrbitalsLab() {
  const { openLab } = useProgress()
  const [id, setId] = useState('2pz')
  const [nuclearZ, setNuclearZ] = useState(1)
  const [fraction, setFraction] = useState(0.12)
  const spec = ORBITAL_CATALOG.find((item) => item.id === id) ?? ORBITAL_CATALOG[0]
  const points = useMemo(() => sampleOrbital(spec.id, 6500, nuclearZ, fraction), [spec.id, nuclearZ, fraction])
  const radius = mostProbableRadius(spec.n, spec.l, nuclearZ)
  useEffect(() => {
    openLab('orbitals')
  }, [openLab])

  return (
    <section className="flex min-h-full flex-col xl:h-full xl:min-h-0 xl:overflow-hidden">
      <LabFlow labPath="/lab/orbitals" />
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-r border-border px-6 py-6">
        <Kicker>Лаборатория орбиталей</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Плотность, не траектория</h1>
        <p className="mt-3">
          Облако показывает, где |ψ|² не ниже выбранной доли максимума. Это форма долей, а не выборка «точка тем вероятнее, чем ярче». Под облаком — радиальная плотность r²R²: по ней находят наиболее вероятный радиус. Цвет — знак действительной ψ, не заряд.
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
        <label className="mt-4 block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="isovalue">
          Порог |ψ|² = {Math.round(fraction * 100)}% максимума
        </label>
        <input
          id="isovalue"
          className="mt-2 w-full accent-primary"
          type="range"
          min={2}
          max={45}
          value={Math.round(fraction * 100)}
          onChange={(event) => setFraction(Number(event.target.value) / 100)}
        />
        <p className="mt-4 text-sm">{spec.note}</p>
        <p className="mt-3 text-sm">
          Наиболее вероятный радиус по r²R²: {radius.toFixed(2)} a₀. При Z = 1 у 1s он равен 1 a₀, а среднее расстояние ⟨r⟩ — 1,5 a₀.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          n = {spec.n}, l = {spec.l}. Радиальных узлов: {spec.n - spec.l - 1}. Угловых узловых поверхностей: {spec.l}. Вращение — левая кнопка мыши или один палец. Масштаб — колёсико или щипок. Правая кнопка сдвигает картинку, а не вращает её.
        </p>
        <ul className="mt-4 text-sm text-muted-foreground">
          <li>Синий — положительная доля ψ</li>
          <li>Янтарный — отрицательная доля ψ</li>
          <li>Оси: красная x, зелёная y, синяя z</li>
          <li>Красная точка в центре — ядро, не в масштабе</li>
        </ul>
        <button
          type="button"
          className="mt-4 text-sm text-primary"
          onClick={() => {
            setId('2pz')
            setNuclearZ(1)
            setFraction(0.12)
          }}
        >
          Вернуть 2pz, Z = 1, порог 12%
        </button>
      </div>
      <div className="grid min-h-[640px] grid-rows-[minmax(420px,1fr)_190px] xl:min-h-0">
        <div className="relative min-h-0 overflow-hidden bg-viewport">
          <OrbitalView points={points} viewKey={`${spec.id}-${nuclearZ}`} />
          {points.length === 0 ? (
            <p className="absolute bottom-4 left-4 text-sm text-slate-300">При таком пороге облако пустое. Снизьте долю.</p>
          ) : null}
        </div>
        <div className="min-h-0 border-t border-border">
          <RadialPlot n={spec.n} l={spec.l} nuclearZ={nuclearZ} />
        </div>
      </div>
      </div>
    </section>
  )
}
