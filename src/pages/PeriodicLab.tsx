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
    <section className="flex min-h-full flex-col xl:h-full xl:min-h-0 xl:overflow-hidden">
      <LabFlow labPath="/lab/periodic" />
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="overflow-auto px-5 py-5">
        <Kicker>Периодическая таблица</Kicker>
        <div className="mt-3 flex items-end justify-between gap-4">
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
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
          {compare === undefined
            ? 'Щелчок выбирает элемент. Цвет клетки — блок, не «тип вещества».'
            : 'Сравнение включено: щелчок меняет второй элемент и не трогает первый. Чтобы сменить первый, выключите сравнение.'}
        </p>
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[760px]">
            <PeriodicTable selected={z} compare={compare} onSelect={select} />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-[160px_220px_minmax(0,1fr)] items-end gap-4">
          <label className="text-sm">
            Период
            <select className="mt-1 h-10 w-full border border-border bg-card px-2" value={period} onChange={(event) => setPeriod(Number(event.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Свойство
            <select className="mt-1 h-10 w-full border border-border bg-card px-2" value={property} onChange={(event) => setProperty(event.target.value as typeof property)}>
              <option value="ieKj">Энергия ионизации</option>
              <option value="radiusPm">Ковалентный радиус</option>
              <option value="en">Электроотрицательность</option>
            </select>
          </label>
          <p className="pb-2 text-xs text-muted-foreground">На графике 6-го и 7-го периодов между 2-й и 4-й группой оставлен промежуток: там стоят лантаноиды или актиноиды, и они не нарисованы столбцами.</p>
        </div>
        <div className="mt-3">
          <TrendChart period={period} property={property} selected={z} />
        </div>
      </div>
      <aside className="overflow-auto border-l border-border px-5 py-5">
        {element ? <ElementCard zLabel="Выбран" elementZ={element.z} /> : null}
        {other ? (
          <div className="mt-6 border-t border-border pt-4">
            <ElementCard zLabel="Сравнение" elementZ={other.z} />
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">Включите сравнение и щёлкните второй элемент. Повторный щелчок по нему снимает выбор.</p>
        )}
      </aside>
      </div>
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
      <h2 className="font-sans text-3xl text-primary">
        {element.symbol} <span className="text-xl text-foreground">{element.name}</span>
      </h2>
      <p className="text-sm text-muted-foreground">
        {categoryLabel[element.category]}, блок {element.block}, период {element.period}, группа {element.group}
      </p>
      {layoutNotes[element.z] ? <p className="mt-2 text-sm">{layoutNotes[element.z]}</p> : null}
      <p className="mt-3 break-words text-sm">{formatConfig(fills)}</p>
      <p className="text-xs text-muted-foreground">{shorthand(fills) ?? 'полная запись, без остова'}</p>
      <div className="mt-3">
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
