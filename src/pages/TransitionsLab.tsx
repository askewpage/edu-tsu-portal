import { useEffect, useState } from 'react'
import { EnergyDiagram, SpectrumBar } from '../components/EnergyDiagram'
import { Kicker, NumberField } from '../components/ui'
import { bandOf, hydrogenicTransition, spectralLines, wavelengthColor } from '../physics/hydrogen'
import { elementOf } from '../data/elements'
import { useProgress } from '../progress/ProgressContext'

export function TransitionsLab() {
  const { openLab } = useProgress()
  const [z, setZ] = useState(1)
  const [nInitial, setNInitial] = useState(3)
  const [nFinal, setNFinal] = useState(2)
  const [arm, setArm] = useState<'initial' | 'final'>('initial')
  useEffect(() => {
    openLab('transitions')
  }, [openLab])

  const transition = hydrogenicTransition(nInitial, nFinal, z)
  const color = transition ? wavelengthColor(transition.wavelengthNm) : { hex: '#94A3B8', visible: false }
  const element = elementOf(z)

  function pick(n: number) {
    if (arm === 'initial') {
      setNInitial(n)
      setArm('final')
    } else {
      setNFinal(n)
      setArm('initial')
    }
  }

  return (
    <section className="grid h-full min-h-0 grid-cols-[360px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-r border-border px-6 py-6">
        <Kicker>Переходы</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Фотон между уровнями</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Считается водородоподобный ион: один электрон и ядро с зарядом Z. При Z = 2 это He⁺, а не нейтральный гелий. Тонкая структура по j не включена.
        </p>
        <div className="mt-4">
          <NumberField label="Заряд ядра Z" value={z} min={1} max={8} onChange={setZ} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{element ? `${element.name}, модель одноэлектронного иона` : ''}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <NumberField label="Начальный n" value={nInitial} min={1} max={12} onChange={setNInitial} />
          <NumberField label="Конечный n" value={nFinal} min={1} max={12} onChange={setNFinal} />
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" aria-pressed={arm === 'initial'} className={`h-9 border px-3 text-sm ${arm === 'initial' ? 'border-primary bg-primary text-on-primary' : 'border-border'}`} onClick={() => setArm('initial')}>
            Клик задаёт начальный
          </button>
          <button type="button" aria-pressed={arm === 'final'} className={`h-9 border px-3 text-sm ${arm === 'final' ? 'border-primary bg-primary text-on-primary' : 'border-border'}`} onClick={() => setArm('final')}>
            Клик задаёт конечный
          </button>
        </div>
        {transition ? (
          <div className="mt-6 border-t border-border pt-4 text-sm">
            <p>{transition.kind === 'emission' ? 'Испускание' : transition.kind === 'absorption' ? 'Поглощение' : 'Перехода нет'}</p>
            <p>Серия {transition.series}</p>
            {Number.isFinite(transition.wavelengthNm) ? (
              <>
                <p>λ = {transition.wavelengthNm.toFixed(2)} нм, {bandOf(transition.wavelengthNm)}</p>
                <p>f = {(transition.frequencyHz / 1e12).toFixed(2)} ТГц</p>
                <p>E = {transition.energyEv.toFixed(3)} эВ</p>
                <p className="mt-2 flex items-center gap-2">
                  <span className="inline-block h-4 w-4 border border-border" style={{ background: color.hex }} />
                  {color.visible ? 'условный цвет восприятия' : 'вне видимого окна, цвет на шкале условный'}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">{transition.approximation}</p>
                {Math.abs(nInitial - nFinal) !== 1 && transition.kind !== 'none' ? (
                  <p className="mt-2 text-xs text-muted-foreground">Для дипольного излучения водорода нужно ещё Δl = ±1. Уровни с одним только n этого не гарантируют.</p>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-col">
        <div className="min-h-0 flex-1">
          <EnergyDiagram z={z} nInitial={nInitial} nFinal={nFinal} onPick={pick} />
        </div>
        <div className="border-t border-border bg-card px-4 py-2">
          <SpectrumBar lines={spectralLines(Math.min(nInitial, nFinal), z, 8)} activeNm={transition?.wavelengthNm} />
        </div>
      </div>
    </section>
  )
}
