import { useState } from 'react'
import { Link } from 'react-router-dom'
import { OrbitalView } from '../components/OrbitalView'
import { Kicker } from '../components/ui'
import { levelMeta, topicDone, topics } from '../data/topics'
import { ORBITAL_CATALOG } from '../physics/orbitals'
import { spectralLines } from '../physics/hydrogen'
import { SpectrumBar } from '../components/EnergyDiagram'
import { useProgress } from '../progress/ProgressContext'

const homeOrbitals = ['1s', '2s', '2pz']

export function Observatory() {
  const [orbitalId, setOrbitalId] = useState('1s')
  const { progress } = useProgress()
  const spec = ORBITAL_CATALOG.find((item) => item.id === orbitalId) ?? ORBITAL_CATALOG[0]
  const next = topics.find((topic) => !topicDone(topic, progress))
  const balmer = spectralLines(2, 1, 7)

  return (
    <section className="grid min-h-full grid-cols-1 xl:h-full xl:min-h-0 xl:grid-cols-[minmax(18rem,30%)_minmax(0,1fr)]">
      <div className="flex flex-col border-border px-5 py-6 xl:overflow-auto xl:border-r">
        <Kicker>Исследовательская станция</Kicker>
        <h1 className="mt-3 font-sans text-5xl leading-[0.95] text-primary">Строение атома</h1>
        <p className="mt-6 max-w-[42ch] text-base leading-7">
          Изучайте атом от ядра до орбиталей. Каждый уровень объединяет объяснения, модели и задания для самостоятельной проверки.
        </p>
        {next ? (
          <Link to={`/topic/${next.id}`} className="mt-5 inline-flex min-h-11 w-fit items-center rounded-md bg-primary px-4 text-sm text-on-primary">
            {progress.topics.length ? 'Продолжить' : 'Начать маршрут'} · {next.title}
          </Link>
        ) : (
          <Link to="/route" className="mt-5 inline-flex min-h-11 w-fit items-center rounded-md bg-primary px-4 text-sm text-on-primary">
            Маршрут пройден
          </Link>
        )}
        <ol className="mt-6 border-t border-border">
          {levelMeta.map((level) => {
            const group = topics.filter((topic) => topic.level === level.level)
            const closed = group.filter((topic) => topicDone(topic, progress)).length
            return (
              <li key={level.level} className="border-b border-border">
                <Link to={`/topic/${(group.find(topic => !topicDone(topic, progress)) ?? group[0]).id}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-4 py-4 hover:bg-muted">
                <span className="font-sans text-2xl text-primary">0{level.level}</span>
                <span>
                  <span className="block font-sans text-xl">{level.title}</span>
                  <span className="text-sm text-muted-foreground">{level.text}</span>
                </span>
                <span className="text-sm text-muted-foreground" title="Закрытые шаги маршрута">
                  {closed}/{group.length}
                </span>
                </Link>
              </li>
            )
          })}
        </ol>
        <details className="mt-6 rounded-lg border border-border bg-card px-4 py-2">
          <summary className="font-medium text-primary">Спектр водорода</summary>
        <div className="mt-4">
          <p className="mb-1 text-sm text-muted-foreground">Серия Бальмера водорода: испускание на уровень n = 2. Это не спектр орбитали сверху. Длины волн вакуумные.</p>
          <SpectrumBar lines={balmer} />
        </div>
        </details>

      </div>
      <div className="flex min-h-0 flex-col p-4 xl:p-0">
        <div className="relative h-[clamp(20rem,52svh,38rem)] shrink-0 overflow-hidden rounded-xl xl:h-auto xl:min-h-72 xl:flex-1 xl:rounded-none bg-viewport">
          <OrbitalView orbitalId={orbitalId} />
          <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-viewport/90 px-4 py-2 text-sm text-[#cbd5e1]">
            {spec.label}. Область, где |ψ|² выше 12% максимума. Синий и янтарный — знак ψ, не заряд.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-border bg-card p-3">
          {homeOrbitals.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={orbitalId === id}
              onClick={() => setOrbitalId(id)}
              className={`h-10 border px-4 text-sm ${orbitalId === id ? 'border-primary bg-primary text-on-primary' : 'border-border bg-card hover:bg-muted'}`}
            >
              {id}
            </button>
          ))}
          <p className="text-sm text-muted-foreground">{spec.note}</p>
        </div>

      </div>
    </section>
  )
}
