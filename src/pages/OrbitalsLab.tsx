import { useEffect, useState } from 'react'
import { RadialPlot } from '../components/RadialPlot'
import { LabWorkspace } from '../components/LabWorkspace'
import { OrbitalView } from '../components/OrbitalView'
import { ORBITAL_CATALOG } from '../physics/orbitals'
import { useProgress } from '../progress/ProgressContext'

export function OrbitalsLab() {
  const { openLab } = useProgress()
  const [id, setId] = useState('2pz')
  const [nuclearZ, setNuclearZ] = useState(1)
  const spec = ORBITAL_CATALOG.find(item => item.id === id) ?? ORBITAL_CATALOG[0]
  useEffect(() => { openLab('orbitals') }, [openLab])

  return (
    <LabWorkspace
      path="/lab/orbitals"
      name="Лаборатория орбиталей"
      title="Исследуйте форму орбитали"
      introduction="Выберите орбиталь. Там, где точки расположены гуще, электрон обнаруживается чаще. Сравните сферическое облако s и направленные облака p, d, f."
      scene={(
        <div className="grid h-full grid-rows-[minmax(0,1fr)_auto]">
          <div className="relative min-h-0 overflow-hidden bg-viewport">
            <OrbitalView orbitalId={spec.id} nuclearZ={nuclearZ} />
          </div>
          <div className="h-[clamp(7rem,14svh,10rem)] border-t border-border">
            <RadialPlot n={spec.n} l={spec.l} nuclearZ={nuclearZ} />
          </div>
        </div>
      )}
    >
      <div className="mt-4 grid grid-cols-4 gap-2">
        {ORBITAL_CATALOG.map(orbital => (
          <button key={orbital.id} type="button" aria-pressed={orbital.id === spec.id} onClick={() => setId(orbital.id)}
            className={`h-10 border text-sm ${orbital.id === spec.id ? 'border-primary bg-primary text-on-primary' : 'border-border hover:bg-muted'}`}>
            {orbital.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm">{spec.note}</p>
      <label className="mt-5 block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="nuclear-z">
        Заряд ядра Z = {nuclearZ}
      </label>
      <input id="nuclear-z" className="mt-2 w-full accent-primary" type="range" min={1} max={8} value={nuclearZ} onChange={event => setNuclearZ(Number(event.target.value))} />
      <p className="mt-2 text-sm text-muted-foreground">Модель атома с одним электроном. При увеличении заряда ядра облако становится компактнее.</p>
      <p className="mt-4 text-sm">Каждая точка — возможное положение одного электрона. Точки хаотично обновляются, показывая распределение вероятности. График показывает, на каких расстояниях от ядра электрон обнаруживается чаще всего.</p>
      <p className="mt-3 text-sm text-muted-foreground">Красная точка — ядро, цветные линии — координатные оси. Тяните сцену для вращения, прокручивайте для изменения масштаба.</p>
      <button type="button" className="mt-4 text-sm text-primary" onClick={() => { setId('2pz'); setNuclearZ(1) }}>Вернуть 2pz водорода</button>
    </LabWorkspace>
  )
}
