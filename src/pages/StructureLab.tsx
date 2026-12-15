import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PeriodicTable } from '../components/PeriodicTable'
import { StructureBoxes } from '../components/StructureBoxes'
import { StructureCloud } from '../components/stage/StructureCloud'
import { LabWorkspace } from '../components/LabWorkspace'
import { ElementSelect } from '../components/ui'
import { elementOf } from '../data/elements'
import { configuration, formatConfig, superscriptNumber } from '../physics/electrons'
import { splitCore, type LevelOrder } from '../physics/structure'
import { useProgress } from '../progress/ProgressContext'

function piece(id: string, electrons: number) {
  return `${id}${superscriptNumber(electrons)}`
}

export function StructureLab() {
  const { openLab } = useProgress()
  const [params, setParams] = useSearchParams()
  const requested = Number(params.get('e'))
  const z = elementOf(requested) ? requested : 1
  const [order, setOrder] = useState<LevelOrder>('energy')
  const [tableOpen, setTableOpen] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    openLab('structure')
  }, [openLab])

  useEffect(() => {
    if (!elementOf(requested)) setParams(prev => { prev.set('e', '1'); return prev }, { replace: true })
  }, [requested, setParams])

  const element = elementOf(z)
  const fills = configuration(z, z).fills
  const parts = splitCore(fills)
  const formula = fills.map((item) => piece(item.id, item.electrons)).join('')

  function choose(next: number) {
    const clamped = Math.min(118, Math.max(1, next))
    setParams(prev => { prev.set('e', String(clamped)); return prev }, { replace: true })
    setNotice('')
  }

  async function copy(text: string, ok: string) {
    try {
      await navigator.clipboard.writeText(text)
      setNotice(ok)
    } catch {
      setNotice('Буфер обмена недоступен. Выделите формулу вручную.')
    }
  }

  return (
    <LabWorkspace path="/lab/structure" name="Электронное строение" title="Орбитали и ячейки"
      introduction="Выберите элемент и сопоставьте занятые орбитали с ячейками электронной конфигурации."
      scene={<StructureCloud z={z} />}>
          <div className="pt-2">
            <p className="font-sans text-3xl text-primary">
              {element?.symbol} <span className="text-2xl text-foreground">{element?.name}</span>
            </p>
            <p className="mt-1 font-mono text-sm break-all" aria-label="Электронная формула">
              {parts.core.map((item) => piece(item.id, item.electrons)).join('')}
              <span className="text-secondary">{parts.valence.map((item) => piece(item.id, item.electrons)).join('')}</span>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Синим выделен хвост после остова благородного газа. У {element?.symbol} это {formatConfig(parts.valence) || 'вся внешняя оболочка'}.
              Ячейки ниже — то же основное состояние, что точки спинов на орбиталях. Сравнение с кольцами Бора — в <Link to="/lab/shells" className="text-primary">лаборатории оболочек</Link>, форма одной ψ — в <Link to="/lab/orbitals" className="text-primary">орбиталях</Link>.
            </p>
          </div>
          <div className="shrink-0 border-t border-border bg-card py-3">
            <div className="flex items-center gap-3">
              <button type="button" className="h-11 w-11 shrink-0 border border-border text-lg hover:bg-muted" aria-label="Предыдущий элемент" onClick={() => choose(z - 1)}>
                −
              </button>
              <label className="min-w-0 flex-1">
                <span className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Любой элемент, Z от 1 до 118</span>
                <input
                  className="mt-2 h-3 w-full cursor-pointer accent-primary"
                  type="range"
                  min={1}
                  max={118}
                  step={1}
                  value={z}
                  aria-valuemin={1}
                  aria-valuemax={118}
                  aria-valuenow={z}
                  aria-valuetext={`${element?.name ?? ''}, Z ${z}`}
                  aria-label="Номер химического элемента"
                  onChange={(event) => choose(Number(event.target.value))}
                />
              </label>
              <button type="button" className="h-11 w-11 shrink-0 border border-border text-lg hover:bg-muted" aria-label="Следующий элемент" onClick={() => choose(z + 1)}>
                +
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <div className="w-full max-w-72">
                <ElementSelect z={z} onChange={choose} label="Поиск" />
              </div>
              <button type="button" className={chip(tableOpen)} aria-pressed={tableOpen} onClick={() => setTableOpen((value) => !value)}>
                Периодическая таблица
              </button>
              <button type="button" className="h-10 border border-border px-3 text-sm hover:bg-muted" onClick={() => copy(formula, 'Формула скопирована')}>
                Копировать формулу
              </button>
              <button
                type="button"
                className="h-10 border border-border px-3 text-sm hover:bg-muted"
                onClick={() => copy(window.location.href, 'Ссылка скопирована')}
              >
                Копировать ссылку
              </button>
              {notice ? <p className="text-sm text-muted-foreground">{notice}</p> : null}
            </div>
            {tableOpen ? (
              <div className="mt-4 max-h-64 overflow-auto">
                <div className="min-w-[760px]"><PeriodicTable selected={z} onSelect={choose} /></div>
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2 pt-3">
            <button type="button" aria-pressed={order === 'n'} className={chip(order === 'n')} onClick={() => setOrder('n')}>
              По числу n
            </button>
            <button type="button" aria-pressed={order === 'energy'} className={chip(order === 'energy')} onClick={() => setOrder('energy')}>
              По энергии заполнения
            </button>
          </div>
          <div className="min-w-0">
            <StructureBoxes fills={fills} order={order} />
          </div>
    </LabWorkspace>
  )
}

function chip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-primary bg-primary text-on-primary' : 'border-border hover:bg-muted'}`
}
