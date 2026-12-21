import { categoryLabel, elements, type ElementRecord } from '../data/elements'

const blockTint: Record<string, string> = {
  s: 'bg-[#1e3a5f]/10',
  p: 'bg-secondary/10',
  d: 'bg-accent/15',
  f: 'bg-[#d97706]/15',
}

const blockLegend = [
  { id: 's', label: 's-блок' },
  { id: 'p', label: 'p-блок' },
  { id: 'd', label: 'd-блок' },
  { id: 'f', label: 'f-блок' },
]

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
    <div>
      <div className="overflow-x-auto overflow-y-hidden">
        <div className="grid min-w-[620px] grid-cols-[1rem_repeat(18,minmax(0,1fr))] gap-[2px]" role="grid" aria-label="Периодическая таблица">
          <div />
          {Array.from({ length: 18 }, (_, column) => (
            <div key={`group-${column}`} className="text-center text-[10px] text-muted-foreground">
              {column + 1}
            </div>
          ))}
          {Array.from({ length: 10 }, (_, row) => {
            const y = row + 1
            return [
              <div key={`period-${y}`} className="flex items-center text-[10px] text-muted-foreground">
                {y <= 7 ? y : y === 9 ? 'La' : y === 10 ? 'Ac' : ''}
              </div>,
              ...Array.from({ length: 18 }, (_, column) => {
                const element = elements.find((item) => item.y === y && item.x === column + 1)
                if (element) {
                  return (
                    <ElementCell
                      key={element.z}
                      element={element}
                      selected={element.z === selected}
                      compared={element.z === compare}
                      onSelect={onSelect}
                    />
                  )
                }
                if (y === 6 && column === 2) {
                  return <RangeCell key="lanthanides" label="57–71" name="Лантаноиды" onSelect={() => onSelect(57)} />
                }
                if (y === 7 && column === 2) {
                  return <RangeCell key="actinides" label="89–103" name="Актиноиды" onSelect={() => onSelect(89)} />
                }
                return <div key={`empty-${y}-${column}`} className={y === 8 ? 'h-1.5' : undefined} />
              }),
            ]
          })}
        </div>
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {blockLegend.map((block) => (
          <li key={block.id} className="flex items-center gap-2">
            <span className={`h-3 w-3 border border-border ${blockTint[block.id]}`} />
            {block.label}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-muted-foreground">
        Группы — сверху, периоды — слева. Клетки 57–71 и 89–103 открывают лантан и актиний.
      </p>
    </div>
  )
}

function RangeCell({ label, name, onSelect }: { label: string; name: string; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${name}, элементы ${label}. Открыть первый элемент ряда.`}
      className="flex h-[38px] items-center justify-center border border-dashed border-primary px-0.5 text-center text-[9px] leading-tight text-primary"
    >
      {label}
    </button>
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
      title={`${element.name} · ${element.z}`}
      onClick={() => onSelect(element.z)}
      className={`element-cell flex h-[38px] flex-col items-center justify-center gap-px border border-border text-center leading-none text-foreground ${selected ? '' : (blockTint[element.block] ?? 'bg-card')}`}
    >
      <span className="text-[10px] opacity-70">{element.z}</span>
      <span className="font-sans text-lg leading-none font-semibold">{element.symbol}</span>
    </button>
  )
}

export function TrendChart({
  period,
  property,
  selected,
}: {
  period: number
  property: 'radiusPm' | 'en' | 'ieKj'
  selected?: number
}) {
  const row = elements.filter((element) => element.period === period && element.y <= 7).sort((a, b) => a.x - b.x)
  const items: Array<{ kind: 'element'; element: ElementRecord } | { kind: 'gap'; label: string }> = []
  for (const element of row) {
    if (period >= 6 && element.group === 4) items.push({ kind: 'gap', label: period === 6 ? 'La–Lu' : 'Ac–Lr' })
    items.push({ kind: 'element', element })
  }
  const values = row.map((element) => element[property])
  const finite = values.filter((value): value is number => value !== null)
  const max = Math.max(...finite, 1)
  const title = property === 'radiusPm' ? 'Ковалентный радиус, пм' : property === 'en' ? 'Электроотрицательность Полинга' : 'Первая энергия ионизации, кДж/моль'
  return (
    <div>
      <p className="mb-2 text-xs tracking-[0.14em] text-muted-foreground uppercase">{title}</p>
      <div className="flex h-36 items-end gap-1 border-b border-border">
        {items.map((item) => {
          if (item.kind === 'gap') {
            return (
              <div key={item.label} className="flex h-full w-10 shrink-0 flex-col justify-end">
                <div className="min-h-4 flex-1 border-x border-dashed border-border bg-muted" />
                <div className="pt-1 text-center text-[10px] leading-tight text-muted-foreground">{item.label}</div>
              </div>
            )
          }
          const value = item.element[property]
          const height = value === null ? 0 : (value / max) * 100
          const active = item.element.z === selected
          return (
            <div key={item.element.z} className="flex h-full flex-1 flex-col justify-end">
              <div
                className={active ? 'bg-accent' : 'bg-primary'}
                style={{ height: `${height}%` }}
                title={value === null ? `${item.element.symbol}: нет значения` : `${item.element.symbol}: ${value}`}
              />
              <div className={`pt-1 text-center text-[10px] ${active ? 'text-foreground' : 'text-muted-foreground'}`}>{item.element.symbol}</div>
            </div>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Высота нормирована на максимум этого периода. Пустой столбец — в источнике нет значения.
        {period >= 6 ? ` Промежуток ${period === 6 ? 'La–Lu' : 'Ac–Lr'} не входит в столбцы: иначе скачок от Ba к Hf выглядел бы как соседство по Z.` : ''}
      </p>
    </div>
  )
}
