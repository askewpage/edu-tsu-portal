import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PeriodicTable } from '../components/PeriodicTable'
import { StructureBoxes } from '../components/StructureBoxes'
import { StructureStage } from '../components/StructureStage'
import { LabFlow } from '../components/StudyFlow'
import { ElementSelect } from '../components/ui'
import { elementOf } from '../data/elements'
import { configuration, formatConfig, superscriptNumber } from '../physics/electrons'
import { splitCore, type LevelOrder } from '../physics/structure'
import { useReducedMotion } from '../components/useReducedMotion'
import { useProgress } from '../progress/ProgressContext'

function piece(id: string, electrons: number) {
  return `${id}${superscriptNumber(electrons)}`
}

export function StructureLab() {
  const { openLab } = useProgress()
  const reduced = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const requested = Number(params.get('e'))
  const z = elementOf(requested) ? requested : 1
  const [bySubshell, setBySubshell] = useState(true)
  const [order, setOrder] = useState<LevelOrder>('energy')
  const [running, setRunning] = useState(!reduced)
  const [tableOpen, setTableOpen] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    openLab('structure')
  }, [openLab])

  useEffect(() => {
    if (!elementOf(requested)) setParams({ e: '1' }, { replace: true })
  }, [requested, setParams])

  const element = elementOf(z)
  const fills = configuration(z, z).fills
  const parts = splitCore(fills)
  const formula = fills.map((item) => piece(item.id, item.electrons)).join('')

  function choose(next: number) {
    const clamped = Math.min(118, Math.max(1, next))
    setParams({ e: String(clamped) }, { replace: true })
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
    <section className="flex min-h-full flex-col xl:h-full xl:min-h-0 xl:overflow-hidden">
      <LabFlow labPath="/lab/structure" />
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="relative min-h-[480px] bg-viewport xl:min-h-0">
          <div className="absolute inset-0">
            <StructureStage fills={fills} bySubshell={bySubshell} running={running} />
          </div>
          <div className="absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-[#071422] via-[#071422]/85 to-transparent px-5 pt-4 pb-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs tracking-[0.16em] text-slate-300 uppercase">Электронное строение</p>
                <h1 className="font-sans text-2xl text-white">Оболочки и ячейки</h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={!bySubshell} className={darkChip(!bySubshell)} onClick={() => setBySubshell(false)}>
                  Цвет по оболочке
                </button>
                <button type="button" aria-pressed={bySubshell} className={darkChip(bySubshell)} onClick={() => setBySubshell(true)}>
                  Цвет по подуровню
                </button>
                <button type="button" aria-pressed={!running} className={darkChip(!running)} onClick={() => setRunning((value) => !value)}>
                  {running ? 'Остановить электроны' : 'Продолжить вращение'}
                </button>
              </div>
            </div>
          </div>
          <p className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#071422] to-transparent px-5 pt-8 pb-3 text-xs text-slate-300">
            Кольцо — главное число n, не орбита. Вращение не изображает движение. Ячейки справа — основное состояние по правилу Хунда.
            <span className="mt-1 flex flex-wrap gap-3">
              <span style={{ color: '#2563eb' }}>● s</span>
              <span style={{ color: '#059669' }}>● p</span>
              <span style={{ color: '#d97706' }}>● d</span>
              <span style={{ color: '#7c3aed' }}>● f</span>
            </span>
          </p>
        </div>
        <div className="flex min-h-0 flex-col overflow-auto border-border xl:border-l">
          <div className="px-4 pt-4">
            <p className="font-sans text-3xl text-primary">
              {element?.symbol} <span className="text-2xl text-foreground">{element?.name}</span>
            </p>
            <p className="mt-1 font-mono text-sm break-all" aria-label="Электронная формула">
              {parts.core.map((item) => piece(item.id, item.electrons)).join('')}
              <span className="text-secondary">{parts.valence.map((item) => piece(item.id, item.electrons)).join('')}</span>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Синим выделен хвост после остова благородного газа. У {element?.symbol} это {formatConfig(parts.valence) || 'вся внешняя оболочка'}.
              Сравнение с кольцами Бора — в <Link to={`/lab/shells`} className="text-primary">лаборатории оболочек</Link>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 px-4 pt-3">
            <button type="button" aria-pressed={order === 'n'} className={chip(order === 'n')} onClick={() => setOrder('n')}>
              По числу n
            </button>
            <button type="button" aria-pressed={order === 'energy'} className={chip(order === 'energy')} onClick={() => setOrder('energy')}>
              По энергии заполнения
            </button>
          </div>
          <div className="min-h-64 flex-1">
            <StructureBoxes fills={fills} order={order} />
          </div>
        </div>
      </div>
      <div className="shrink-0 border-t border-border bg-card px-5 py-3">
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
          <div className="w-72">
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
            <PeriodicTable selected={z} onSelect={choose} />
          </div>
        ) : null}
      </div>
    </section>
  )
}

function chip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-primary bg-primary text-on-primary' : 'border-border hover:bg-muted'}`
}

function darkChip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-white bg-white text-primary' : 'border-white/40 text-slate-100 hover:bg-white/10'}`
}
