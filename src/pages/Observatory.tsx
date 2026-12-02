import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CloudCanvas } from '../components/CloudCanvas'
import { Kicker } from '../components/ui'
import { levelMeta, topics } from '../data/topics'
import { ORBITAL_CATALOG } from '../physics/orbitals'
import { spectralLines } from '../physics/hydrogen'
import { SpectrumBar } from '../components/EnergyDiagram'
import { useProgress } from '../progress/ProgressContext'

const homeOrbitals = ['1s', '2s', '2pz']

export function Observatory() {
  const [orbitalId, setOrbitalId] = useState('1s')
  const { progress } = useProgress()
  const spec = ORBITAL_CATALOG.find((item) => item.id === orbitalId) ?? ORBITAL_CATALOG[0]
  const next = topics.find((topic) => !progress.topics.includes(topic.id)) ?? topics[0]
  const balmer = spectralLines(2, 1, 7)

  return (
    <section className="grid h-full min-h-0 grid-cols-[440px_minmax(0,1fr)]">
      <div className="flex flex-col border-r border-border px-8 py-8">
        <Kicker>Исследовательская станция</Kicker>
        <h1 className="mt-3 font-sans text-5xl leading-[0.95] text-primary">Строение атома</h1>
        <p className="mt-6 max-w-[36ch] text-[15px] leading-7">
          Здесь атом собирают, разбирают и считают. Сначала частицы и заряд, затем конфигурации и спектр, потом волновая функция. Модель Бора на схемах всегда подписана: это не орбиталь.
        </p>
        <ol className="mt-8 border-t border-border">
          {levelMeta.map((level) => {
            const group = topics.filter((topic) => topic.level === level.level)
            const opened = group.filter((topic) => progress.topics.includes(topic.id)).length
            return (
              <li key={level.level} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-4 border-b border-border py-4">
                <span className="font-sans text-2xl text-primary">0{level.level}</span>
                <span>
                  <span className="block font-sans text-xl">{level.title}</span>
                  <span className="text-sm text-muted-foreground">{level.text}</span>
                </span>
                <span className="text-sm text-muted-foreground">
                  {opened}/{group.length}
                </span>
              </li>
            )
          })}
        </ol>
        <Link to={`/topic/${next.id}`} className="mt-auto inline-flex h-10 items-center bg-primary px-4 text-sm text-on-primary">
          Продолжить: {next.title}
        </Link>
      </div>
      <div className="flex min-h-0 flex-col p-6">
        <div className="relative min-h-0 flex-1 bg-viewport">
          <CloudCanvas orbitalId={orbitalId} />
          <p className="pointer-events-none absolute bottom-4 left-4 max-w-sm text-xs text-[#cbd5e1]">
            {spec.label}. Область, где |ψ|² выше 12% максимума. Синий и янтарный — знак ψ, не заряд.
          </p>
        </div>
        <div className="mt-4 flex items-center gap-2">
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
          <SpectrumBar lines={balmer} />
        </div>
      </div>
    </section>
  )
}
