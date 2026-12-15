import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { NucleusView } from '../components/stage/NucleusView'
import { NuclidePlate } from '../components/NuclidePlate'
import { LabFlow } from '../components/StudyFlow'
import { Kicker, NumberField } from '../components/ui'
import { categoryLabel, elementOf } from '../data/elements'
import { configuration, formatConfig, shorthand } from '../physics/electrons'
import { ionicCharge, isotopeNote, massNumber, restEnergyMev, weizsaecker } from '../physics/nucleus'
import { useProgress } from '../progress/ProgressContext'

function bindingNote(binding: { bindingMev: number; perNucleon: number } | null, mass: number): string {
  if (!binding) return 'Для A < 2 формула капли не применяется.'
  if (binding.bindingMev <= 0) return 'Модель даёт отрицательную энергию связи: в этой оценке нуклид не связан. Для лёгких и сильно несимметричных ядер формула ненадёжна.'
  if (mass < 12) return `Для лёгкого ядра оценка грубая. Полная B ≈ ${binding.bindingMev.toFixed(1)} МэВ.`
  return `Формула Вайцзеккера, полная B ≈ ${binding.bindingMev.toFixed(0)} МэВ. Это не измеренная энергия.`
}

const presets = [
  { label: '¹H', protons: 1, neutrons: 0, electrons: 1 },
  { label: '²H', protons: 1, neutrons: 1, electrons: 1 },
  { label: '¹²C', protons: 6, neutrons: 6, electrons: 6 },
  { label: '²³Na⁺', protons: 11, neutrons: 12, electrons: 10 },
  { label: '⁵⁶Fe', protons: 26, neutrons: 30, electrons: 26 },
]

export function BuilderLab() {
  const { openLab } = useProgress()
  const [protons, setProtons] = useState(6)
  const [neutrons, setNeutrons] = useState(6)
  const [electrons, setElectrons] = useState(6)
  useEffect(() => {
    openLab('builder')
  }, [openLab])

  const element = elementOf(protons)
  const charge = ionicCharge(protons, electrons)
  const mass = massNumber(protons, neutrons)
  const config = configuration(protons, electrons)
  const binding = weizsaecker(protons, neutrons)

  const short = shorthand(config.fills)

  return (
    <section className="flex min-h-full flex-col xl:h-full xl:min-h-0 xl:overflow-hidden">
      <LabFlow labPath="/lab/builder" />
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[380px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-border px-6 py-6 xl:border-r">
        <Kicker>Конструктор атома</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Соберите нуклид</h1>
        <p className="mt-3">
          Меняются три числа. Z задаёт элемент, N — изотоп, число электронов — заряд. Справа ядро можно повернуть и приблизить, а электроны видны общим облаком. Разложение по оболочкам — следующий шаг.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="h-9 border border-border px-3 text-sm hover:bg-muted"
              onClick={() => {
                setProtons(preset.protons)
                setNeutrons(preset.neutrons)
                setElectrons(preset.electrons)
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4">
          <NumberField label="Протоны Z" value={protons} min={0} max={118} onChange={setProtons} />
          <NumberField label="Нейтроны N" value={neutrons} min={0} max={176} onChange={setNeutrons} />
          <NumberField label="Электроны" value={electrons} min={0} max={140} onChange={setElectrons} />
        </div>
        <NuclidePlate
          symbol={element?.symbol ?? null}
          name={element?.name ?? 'не элемент'}
          category={element ? categoryLabel[element.category] : 'нужен хотя бы один протон'}
          z={protons}
          massNumber={mass}
          charge={charge}
          atomicWeight={element ? String(element.mass) : null}
          weightIsMixture={element?.massKind === 'weight'}
          restMev={restEnergyMev(protons, neutrons, electrons)}
          binding={binding ? `Оценка B/A ≈ ${binding.perNucleon.toFixed(2)} МэВ. ${bindingNote(binding, mass)}` : bindingNote(binding, mass)}
        />
        <p className="mt-4 text-sm">{isotopeNote(protons, neutrons)}</p>
        <p className="mt-3 text-sm">
          {protons < 1
            ? 'Без протонов химического элемента нет.'
            : charge === 0
              ? `Заряд нулевой: электронов столько же, сколько протонов. A = ${mass} считает нуклоны и не равно атомному весу элемента.`
              : charge > 0
                ? `Электронов меньше, чем протонов, на ${charge}: это катион. A = ${mass} при этом задаёт изотоп, а не заряд.`
                : `Электронов больше, чем протонов, на ${-charge}: это анион. A = ${mass} задаёт изотоп, а не заряд.`}
        </p>
        <p className="mt-3 font-mono text-sm">
          {config.fills.length ? (short ?? formatConfig(config.fills)) : 'электронов нет'}
          {config.overflow > 0 ? ` · ещё ${config.overflow} вне 7p` : ''}
        </p>
        {element ? (
          <p className="mt-2 text-sm">
            <Link to={`/lab/structure?e=${element.z}`} className="text-primary">
              Нейтральный {element.symbol}: формула и ячейки
            </Link>
          </p>
        ) : null}
      </div>
      <div className="relative min-h-[520px] bg-viewport xl:min-h-0">
        <div className="absolute inset-0">
          <NucleusView protons={protons} neutrons={neutrons} electrons={electrons} />
        </div>
      </div>
      </div>
    </section>
  )
}
