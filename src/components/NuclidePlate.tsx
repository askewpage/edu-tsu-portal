import { chargeLabel } from '../physics/nucleus'

export function NuclidePlate({
  symbol,
  name,
  category,
  z,
  massNumber,
  charge,
  atomicWeight,
  weightIsMixture,
  restMev,
  binding,
}: {
  symbol: string | null
  name: string
  category: string
  z: number
  massNumber: number
  charge: number
  atomicWeight: string | null
  weightIsMixture: boolean
  restMev: number
  binding: string
}) {
  const magnitude = Math.abs(charge)
  const chargeText = charge === 0 ? '' : `${magnitude === 1 ? '' : magnitude}${charge > 0 ? '+' : '−'}`
  const spoken = symbol
    ? `${name}, массовое число ${massNumber}, атомный номер ${z}${chargeText ? `, заряд ${chargeText}` : ', нейтральный'}`
    : `Не элемент: протонов ${z}, массовое число ${massNumber}`

  return (
    <figure className="mt-5 border border-border bg-card p-4" aria-label={spoken}>
      <div className="flex items-center gap-4">
        <div className="grid grid-cols-[2.4rem_auto_auto] grid-rows-2 items-center font-sans text-primary" aria-hidden="true">
          <span className="text-right text-sm leading-none">{massNumber}</span>
          <span className="row-span-2 px-1 text-6xl leading-none">{symbol ?? '—'}</span>
          <span className="self-start pt-1 text-xl leading-none">{chargeText}</span>
          <span className="text-right text-sm leading-none">{z}</span>
        </div>
        <figcaption>
          <p className="font-sans text-xl text-foreground">{name}</p>
          <p className="text-sm text-muted-foreground">{category}</p>
          <p className="mt-1 text-sm">{chargeLabel(charge)}</p>
        </figcaption>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
        <div className="min-w-0">
          <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Этот нуклид</p>
          <p className="font-mono text-2xl text-primary">{massNumber}</p>
          <p className="text-xs text-muted-foreground">A = Z + N, нуклоны этого ядра</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Элемент в таблице</p>
          <p className="font-mono text-lg leading-tight break-all text-primary">{atomicWeight ?? '—'}</p>
          <p className="text-xs text-muted-foreground">
            {weightIsMixture ? 'атомный вес смеси изотопов, не масса этого ядра' : 'в справочнике нет стандартного атомного веса'}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm">{binding}</p>
      <p className="mt-1 text-xs text-muted-foreground">Сумма масс покоя {restMev.toFixed(1)} МэВ, без дефекта масс.</p>
    </figure>
  )
}
