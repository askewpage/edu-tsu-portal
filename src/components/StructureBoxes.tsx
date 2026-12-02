import { diagramSubshells, hundBoxes, type LevelOrder } from '../physics/structure'
import type { Subshell } from '../physics/electrons'

export function StructureBoxes({ fills, order }: { fills: Subshell[]; order: LevelOrder }) {
  const rows = diagramSubshells(fills, order)
  const countOf = new Map(fills.map((item) => [item.id, item.electrons]))

  return (
    <div className="min-h-0 overflow-auto bg-card px-4 py-4" aria-label={order === 'n' ? 'Ячейки по главному числу' : 'Ячейки по порядку заполнения'}>
      <p className="mb-3 text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {order === 'n' ? 'Строки — n, столбцы внутри строки — s, p, d, f' : 'Сверху подоболочка, которая заполняется позже'}
      </p>
      <ol className="grid gap-2">
        {rows.map((subshell) => {
          const electrons = countOf.get(subshell.id) ?? 0
          const boxes = hundBoxes(electrons, subshell.capacity)
          return (
            <li key={subshell.id} className="flex items-center gap-3" aria-label={`${subshell.id}, электронов ${electrons}`}>
              <span className="w-10 shrink-0 text-sm text-primary">{subshell.id}</span>
              <span className="flex flex-wrap gap-1">
                {boxes.map((box, index) => (
                  <span
                    key={index}
                    className="inline-flex h-8 w-6 flex-col items-center justify-center border border-border bg-background text-[13px] leading-none text-foreground"
                  >
                    {box.up ? <span aria-hidden="true">↑</span> : null}
                    {box.down ? <span aria-hidden="true">↓</span> : null}
                  </span>
                ))}
              </span>
              <span className="text-xs text-muted-foreground">{electrons}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
