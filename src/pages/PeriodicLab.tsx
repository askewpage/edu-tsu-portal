import { useEffect, useState } from 'react'
import { PeriodicTable, TrendChart } from '../components/PeriodicTable'
import { LabFlow } from '../components/StudyFlow'
import { Kicker, Readout } from '../components/ui'
import { categoryLabel, elementOf } from '../data/elements'
import { KJ_MOL_TO_EV } from '../physics/constants'
import { formatConfig, shorthand } from '../physics/electrons'
import { parseConfig } from '../physics/electrons'
import { useProgress } from '../progress/ProgressContext'

export function PeriodicLab() {
  const { openLab } = useProgress()
  const [z, setZ] = useState(6)
  const [compare, setCompare] = useState<number | undefined>(undefined)
  const [period, setPeriod] = useState(3)
  const [property, setProperty] = useState<'radiusPm' | 'en' | 'ieKj'>('ieKj')
  useEffect(() => {
    openLab('periodic')
  }, [openLab])

  const element = elementOf(z)
  const other = compare ? elementOf(compare) : undefined

  function select(next: number) {
    if (next === z) return
    if (compare === undefined) setZ(next)
    else if (next === compare) setCompare(undefined)
    else setCompare(next)
  }

  return (
    <section className="periodic-lab">
      <div className="periodic-workspace">
        <div className="periodic-main">
          <Kicker>Периодическая таблица</Kicker>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h1 className="font-sans text-3xl text-primary">Свойства вдоль Z</h1>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={compare !== undefined}
                onChange={(event) => setCompare(event.target.checked ? (z === 8 ? 16 : 8) : undefined)}
              />
              Режим сравнения
            </label>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {compare === undefined
              ? 'Выберите элемент, чтобы открыть его свойства.'
              : 'Выберите второй элемент. Чтобы сменить первый, выключите сравнение.'}
          </p>
          <div className="mt-3">
            <PeriodicTable selected={z} compare={compare} onSelect={select} />
          </div>
          {element && <a href="#element-properties" className="periodic-properties-link mt-2 inline-block rounded-md border border-border bg-card px-3 py-2 text-sm text-primary">
            Свойства · {element.symbol}{other ? ` и ${other.symbol}` : ''} ↓
          </a>}
          <div className="mt-4 grid grid-cols-[minmax(4rem,0.5fr)_minmax(0,1.5fr)] items-end gap-3">
            <label className="text-sm">
              Период
              <select className="mt-1 h-9 w-full border border-border bg-card px-2" value={period} onChange={(event) => setPeriod(Number(event.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Свойство
              <select className="mt-1 h-9 w-full border border-border bg-card px-2" value={property} onChange={(event) => setProperty(event.target.value as typeof property)}>
                <option value="ieKj">Энергия ионизации</option>
                <option value="radiusPm">Ковалентный радиус</option>
                <option value="en">Электроотрицательность</option>
              </select>
            </label>
            {period >= 6 && <p className="col-span-full text-sm text-muted-foreground">На графике 6-го и 7-го периодов между 2-й и 4-й группой оставлен промежуток для лантаноидов или актиноидов.</p>}
          </div>
          <div className="mt-2">
            <TrendChart period={period} property={property} selected={z} />
          </div>
        </div>
        <LabFlow labPath="/lab/periodic" />
      </div>
      <aside id="element-properties" className="periodic-drawer">
        {element ? <ElementCard zLabel="Выбран" elementZ={element.z} /> : null}
        {other ? (
          <div className="mt-6 border-t border-border pt-4">
            <ElementCard zLabel="Сравнение" elementZ={other.z} />
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">Включите сравнение и щёлкните второй элемент. Повторный щелчок по нему снимает выбор.</p>
        )}
      </aside>
    </section>
  )
}

const layoutNotes: Record<number, string> = {
  2: 'Гелий — s-элемент, хотя стоит в 18-й группе среди благородных газов: его конфигурация 1s², а не p.',
  57: 'У лантана в конфигурации нет 4f-электрона: дифференцирующий электрон — 5d. В этой таблице La стоит в ряду лантаноидов.',
  89: 'У актиния нет 5f-электрона, конфигурация заканчивается на 6d¹.',
  103: 'Для лоуренсия указана расчётная конфигурация 7s² 7p¹. Это не старая схема 6d¹ и не полностью измеренный спектр атома.',
}

function ElementCard({ elementZ, zLabel }: { elementZ: number; zLabel: string }) {
  const element = elementOf(elementZ)
  if (!element) return null
  const fills = parseConfig(element.config)
  return (
    <div>
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">{zLabel}</p>
      <h2 className="mt-2 flex items-center gap-3 text-primary">
        <span className="flex min-h-[5rem] w-20 shrink-0 flex-col justify-center rounded-lg border border-border bg-muted px-2 text-center">
          <span className="text-xs font-normal tracking-normal text-muted-foreground">{element.z}</span>
          <span className="text-[2.4rem] leading-none font-semibold">{element.symbol}</span>
        </span>
        <span className="min-w-0 text-2xl leading-tight text-foreground break-words">{element.name}</span>
      </h2>
      <p className="mt-3 text-base text-muted-foreground">
        {categoryLabel[element.category]}, блок {element.block}, период {element.period}, группа {element.group}
      </p>
      {layoutNotes[element.z] ? <p className="mt-2 text-sm">{layoutNotes[element.z]}</p> : null}
      <p className="mt-4 break-words font-mono text-base">{formatConfig(fills)}</p>
      <p className="text-sm text-muted-foreground">{shorthand(fills) ?? 'полная запись, без остова'}</p>
      <div className="mt-4 [&_.font-mono]:text-base [&_.text-xs]:text-sm">
        <Readout label="Радиус" value={element.radiusPm === null ? 'нет данных' : `${element.radiusPm} пм`} note="ковалентный, одинарная связь" />
        <Readout label="χ Полинга" value={element.en ?? 'не задана'} />
        <Readout
          label="I₁"
          value={element.ieKj === null ? 'нет данных' : `${element.ieKj} кДж/моль`}
          note={element.ieKj === null ? undefined : `${(element.ieKj * KJ_MOL_TO_EV).toFixed(3)} эВ`}
        />
      </div>
    </div>
  )
}
