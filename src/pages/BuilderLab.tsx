import { useEffect, useState } from 'react'
import { AtomStage } from '../components/AtomStage'
import { Kicker, NumberField, Readout } from '../components/ui'
import { categoryLabel, elementOf } from '../data/elements'
import { configuration, formatConfig, shorthand } from '../physics/electrons'
import { chargeLabel, ionicCharge, isotopeNote, massNumber, nuclideNotation, restEnergyMev, weizsaecker } from '../physics/nucleus'
import { useProgress } from '../progress/ProgressContext'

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

  return (
    <section className="grid h-full min-h-0 grid-cols-[380px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-r border-border px-6 py-6">
        <Kicker>Конструктор атома</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Соберите нуклид</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Z задаёт элемент, N — изотоп, число электронов — заряд. Все величины пересчитываются сразу.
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
        <div className="mt-6">
          <Readout label="Элемент" value={element ? `${element.name} (${element.symbol})` : 'не элемент'} note={element ? categoryLabel[element.category] : 'нужен хотя бы один протон'} />
          <Readout label="Массовое число A" value={mass} />
          <Readout label="Заряд" value={`${charge > 0 ? '+' : ''}${charge}`} note={chargeLabel(charge)} />
          <Readout label="Обозначение" value={element ? nuclideNotation(element.symbol, protons, neutrons, electrons) : '—'} />
          <Readout
            label={element?.massKind === 'weight' ? 'Атомный вес элемента' : 'Массовое число в таблице'}
            value={element ? element.mass : '—'}
            note={element?.massKind === 'weight' ? 'среднее по природной смеси, не масса этого нуклида' : 'у элемента нет стандартного атомного веса'}
          />
          <Readout label="Сумма масс покоя" value={`${restEnergyMev(protons, neutrons, electrons).toFixed(1)} МэВ`} note="без дефекта масс" />
          <Readout
            label="Оценка B/A"
            value={binding ? `${binding.perNucleon.toFixed(2)} МэВ` : '—'}
            note={binding ? `формула Вайцзеккера, полная B ≈ ${binding.bindingMev.toFixed(0)} МэВ` : 'для A < 2 формула капли не применяется'}
          />
        </div>
        <p className="mt-4 text-sm">{isotopeNote(protons, neutrons)}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          Конфигурация: {config.fills.length ? formatConfig(config.fills) : 'электронов нет'}. {shorthand(config.fills) ?? ''}
          {config.overflow > 0 ? ` Ещё ${config.overflow} электронов не помещаются в оболочку до 7p.` : ''}
        </p>
      </div>
      <div className="min-h-0 bg-viewport">
        <AtomStage protons={protons} neutrons={neutrons} electrons={electrons} />
      </div>
    </section>
  )
}
