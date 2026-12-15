import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CloudCanvas } from '../components/CloudCanvas'
import { Kicker } from '../components/ui'
import { labTrail } from '../components/StudyFlow'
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
    <section className="grid min-h-full grid-cols-1 xl:h-full xl:min-h-0 xl:grid-cols-[440px_minmax(0,1fr)]">
      <div className="flex flex-col border-border px-8 py-8 xl:border-r">
        <Kicker>Исследовательская станция</Kicker>
        <h1 className="mt-3 font-sans text-5xl leading-[0.95] text-primary">Строение атома</h1>
        <p className="mt-6 max-w-[42ch] text-base leading-7">
          Сначала частицы и заряд, затем оболочки, потом форма орбиталей. Конструктор, оболочки и строение можно повернуть. Модель Бора на схемах всегда подписана: это не орбиталь.
        </p>
        <ol className="mt-6 grid grid-cols-2 gap-2">
          {labTrail.map((item, index) => (
            <li key={item.to}>
              <Link to={item.to} className="block h-full border border-border px-3 py-2 hover:bg-muted">
                <span className="font-sans text-sm text-primary">
                  0{index + 1} {item.label}
                </span>
                <span className="block text-xs text-muted-foreground">{item.hint}</span>
              </Link>
            </li>
          ))}
        </ol>
        <ol className="mt-6 border-t border-border">
          {levelMeta.map((level) => {
            const group = topics.filter((topic) => topic.level === level.level)
            const closed = group.filter((topic) => topicDone(topic, progress)).length
            return (
              <li key={level.level} className="border-b border-border">
                <Link to="/route" className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-4 py-4 hover:bg-muted">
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
        {next ? (
          <Link to={`/topic/${next.id}`} className="mt-auto inline-flex h-10 items-center bg-primary px-4 text-sm text-on-primary">
            Дальше по маршруту: {next.title}
          </Link>
        ) : (
          <Link to="/route" className="mt-auto inline-flex h-10 items-center bg-primary px-4 text-sm text-on-primary">
            Маршрут пройден
          </Link>
        )}
      </div>
      <div className="flex min-h-[720px] flex-col p-6 xl:min-h-0">
        <div className="relative min-h-[420px] flex-1 bg-viewport">
          <CloudCanvas orbitalId={orbitalId} />
          <p className="pointer-events-none absolute bottom-4 left-4 max-w-sm text-xs text-[#cbd5e1]">
            {spec.label}. Область, где |ψ|² выше 12% максимума. Синий и янтарный — знак ψ, не заряд.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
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
          <p className="ml-4 text-sm text-muted-foreground">{spec.note}</p>
        </div>
        <div className="mt-4">
          <p className="mb-1 text-sm text-muted-foreground">Серия Бальмера водорода: испускание на уровень n = 2. Это не спектр орбитали сверху. Длины волн вакуумные.</p>
          <SpectrumBar lines={balmer} />
        </div>
      </div>
    </section>
  )
}
