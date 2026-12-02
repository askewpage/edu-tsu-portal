import { useEffect, useState } from 'react'
import { EnergyDiagram, SpectrumBar } from '../components/EnergyDiagram'
import { LabFlow } from '../components/StudyFlow'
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
    <section className="flex min-h-full flex-col xl:h-full xl:min-h-0 xl:overflow-hidden">
      <LabFlow labPath="/lab/transitions" />
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[360px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-border px-6 py-6 xl:border-r">
        <Kicker>Переходы</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Фотон между уровнями</h1>
        <p className="mt-3">
          Считается один электрон у ядра с зарядом Z. Энергия берётся из формулы Ридберга с приведённой массой. Тонкая структура по j не включена. Янтарная стрелка вверх — поглощение, зелёная вниз — испускание. Клик по подписи уровня ставит то число, которое выбрано кнопкой ниже.
        </p>
        <div className="mt-4">
          <NumberField label="Заряд ядра Z" value={z} min={1} max={8} onChange={setZ} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {z === 1
            ? 'Нейтральный водород: один протон и один электрон.'
            : `Это не нейтральный ${element?.name ?? 'атом'}, а водородоподобный ион с одним электроном и зарядом ядра ${z}+.`}
        </p>
        <button
          type="button"
          className="mt-3 text-sm text-primary"
          onClick={() => {
            setZ(1)
            setNInitial(3)
            setNFinal(2)
          }}
        >
          Вернуть линию Hα, n = 3 → 2
        </button>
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
                <p className="mt-2 text-sm text-muted-foreground">{transition.approximation}</p>
                {transition.kind !== 'none' ? (
                  <p className="mt-2 text-sm">
                    Соседние n сами по себе линию не гарантируют. Для дипольного излучения водорода нужно ещё Δl = ±1. Переход 2s → 1s запрещён, хотя Δn = 1. На диаграмме есть только n, поэтому стрелка показывает энергию, а не силу линии.
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="flex min-h-[520px] flex-col bg-viewport xl:min-h-0">
        <div className="relative min-h-0 flex-1">
          <div className="absolute inset-0">
            <EnergyDiagram z={z} nInitial={nInitial} nFinal={nFinal} onPick={pick} />
          </div>
        </div>
        <div className="shrink-0 border-t border-white/10 px-3 py-2">
          <p className="text-xs text-slate-300">
            Линии серии с нижним уровнем n = {Math.min(nInitial, nFinal)}, до верхнего n = 8. Шкала подстраивается под длины волн, в том числе инфракрасные.
          </p>
          <SpectrumBar lines={spectralLines(Math.min(nInitial, nFinal), z, 8)} activeNm={transition?.wavelengthNm} onDark />
        </div>
      </div>
      </div>
    </section>
  )
}
