import { categoryLabel, elements, type ElementRecord } from '../data/elements'

const blockTint: Record<string, string> = {
  s: 'bg-[#1e3a5f]/10',
  p: 'bg-secondary/10',
  d: 'bg-accent/15',
  f: 'bg-[#d97706]/15',
}

export function PeriodicTable({
  selected,
  compare,
  onSelect,
}: {
  selected: number
  compare?: number
  onSelect: (z: number) => void
}) {
  return (
    <div className="grid grid-cols-[repeat(18,minmax(0,1fr))] gap-1" role="grid" aria-label="Периодическая таблица">
      {Array.from({ length: 10 }, (_, row) =>
        Array.from({ length: 18 }, (_, column) => {
          const element = elements.find((item) => item.y === row + 1 && item.x === column + 1)
          if (!element) return <div key={`${row}-${column}`} />
          return (
            <ElementCell
              key={element.z}
              element={element}
              selected={element.z === selected}
              compared={element.z === compare}
              onSelect={onSelect}
            />
          )
        }),
      )}
    </div>
  )
}

function ElementCell({
  element,
  selected,
  compared,
  onSelect,
}: {
  element: ElementRecord
  selected: boolean
  compared: boolean
  onSelect: (z: number) => void
}) {
  return (
    <button
      type="button"
      role="gridcell"
      aria-pressed={selected}
      data-selected={selected ? 'true' : 'false'}
      data-compared={compared ? 'true' : 'false'}
      aria-label={`${element.name}, Z ${element.z}, блок ${element.block}, ${categoryLabel[element.category]}`}
      onClick={() => onSelect(element.z)}
      className={`element-cell flex h-12 flex-col items-center justify-center border border-border text-center leading-none text-foreground ${selected ? '' : (blockTint[element.block] ?? 'bg-card')}`}
    >
      <span className="text-[9px] opacity-70">{element.z}</span>
      <span className="font-sans text-sm">{element.symbol}</span>
    </button>
  )
}

export function TrendChart({
  period,
  property,
}: {
  period: number
  property: 'radiusPm' | 'en' | 'ieKj'
}) {
  const row = elements.filter((element) => element.period === period && element.y <= 7).sort((a, b) => a.x - b.x)
  const values = row.map((element) => element[property])
  const finite = values.filter((value): value is number => value !== null)
  const max = Math.max(...finite, 1)
  const title = property === 'radiusPm' ? 'Ковалентный радиус, пм' : property === 'en' ? 'Электроотрицательность Полинга' : 'Первая энергия ионизации, кДж/моль'
  return (
    <div>
      <p className="mb-2 text-xs tracking-[0.14em] text-muted-foreground uppercase">{title}</p>
      <div className="flex h-36 items-end gap-1 border-b border-border">
        {row.map((element) => {
          const value = element[property]
          const height = value === null ? 0 : (value / max) * 100
          return (
            <div key={element.z} className="flex h-full flex-1 flex-col justify-end">
              <div
                className="bg-primary"
                style={{ height: `${height}%` }}
                title={value === null ? `${element.symbol}: нет значения` : `${element.symbol}: ${value}`}
              />
              <div className="pt-1 text-center text-[10px] text-muted-foreground">{element.symbol}</div>
            </div>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Высота нормирована на максимум этого периода. Пустой столбец — в источнике нет значения.</p>
    </div>
  )
}
