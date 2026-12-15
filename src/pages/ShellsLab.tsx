import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShellCloud } from '../components/stage/ShellCloud'
import { LabFlow } from '../components/StudyFlow'
import { ElementSelect, Kicker, NumberField } from '../components/ui'
import { elementOf } from '../data/elements'
import { SUBSHELLS, bohrShells, configuration, formatConfig, principalShells, shorthand, slaterShielding, type PrincipalShell, type Subshell } from '../physics/electrons'
import { schematicMassNumber } from '../physics/nucleus'
import { hundBoxes, splitCore } from '../physics/structure'
import { useProgress } from '../progress/ProgressContext'

export function ShellsLab() {
  const { openLab } = useProgress()
  const [z, setZ] = useState(21)
  const [electrons, setElectrons] = useState(21)
  const [orbital, setOrbital] = useState('4s')
  const [compare, setCompare] = useState(false)
  const [mode, setMode] = useState<'bohr' | 'config'>('config')
  const [z2, setZ2] = useState(26)
  useEffect(() => {
    openLab('shells')
  }, [openLab])

  return (
    <section className="flex min-h-full flex-col xl:h-full xl:min-h-0 xl:overflow-hidden">
      <LabFlow labPath="/lab/shells" />
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[380px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-border px-6 py-6 xl:border-r">
        <Kicker>Оболочки</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Два разных счёта</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Карточка — запись химика. Справа те же электроны можно покрутить: либо кольца Бора по 2n², либо раскладка по конфигурации. У скандия они расходятся: Бор кладёт на n = 3 одиннадцать электронов, конфигурация [Ar] 4s² 3d¹ — девять на n = 3 и два на n = 4.
        </p>
        <ChemistPlate z={z} electrons={electrons} />
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="h-9 border border-border px-3 text-sm hover:bg-muted" onClick={() => { setZ(21); setElectrons(21) }}>
            Скандий: счёты расходятся
          </button>
          <button type="button" className="h-9 border border-border px-3 text-sm hover:bg-muted" onClick={() => { setZ(8); setElectrons(8) }}>
            Кислород: счёты совпадают
          </button>
          <button type="button" aria-pressed={mode === 'bohr'} className={modeChip(mode === 'bohr')} onClick={() => setMode('bohr')}>
            Счёт Бора
          </button>
          <button type="button" aria-pressed={mode === 'config'} className={modeChip(mode === 'config')} onClick={() => setMode('config')}>
            Счёт конфигурации
          </button>
        </div>
        <div className="mt-4">
          <ElementSelect
            z={z}
            onChange={(next) => {
              setZ(next)
              setElectrons(next)
            }}
          />
        </div>
        <div className="mt-4">
          <NumberField label="Электроны" value={electrons} min={0} max={140} onChange={setElectrons} />
        </div>
        <button type="button" className="mt-3 text-sm text-primary" onClick={() => setElectrons(z)}>
          Вернуть нейтральный атом
        </button>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={compare} onChange={(event) => setCompare(event.target.checked)} />
          Сравнить со вторым нейтральным элементом
        </label>
        {compare ? (
          <div className="mt-3">
            <ElementSelect z={z2} label="Второй элемент, нейтральный" onChange={setZ2} />
            <p className="mt-2 text-xs text-muted-foreground">Число электронов первого атома на второй не переносится.</p>
          </div>
        ) : null}
        {compare ? <ChemistPlate z={z2} electrons={z2} compared /> : null}
        <Shielding z={z} electrons={electrons} orbital={orbital} onOrbital={setOrbital} />
      </div>
      <div className={`grid min-h-[520px] bg-viewport xl:min-h-0 ${compare ? 'xl:grid-cols-2' : 'grid-cols-1'}`}>
        <StagePane z={z} electrons={electrons} mode={mode} />
        {compare ? <StagePane z={z2} electrons={z2} mode={mode} /> : null}
      </div>
      </div>
    </section>
  )
}

function shellCountMessage(differ: boolean, hasInnerDOrF: boolean): string {
  if (differ) {
    return 'Счёты разошлись. Так бывает, когда следующий s-уровень заполняется раньше, чем достроена d- или f-подоболочка. Жёлтое кольцо на сцене — этот уровень. Сами кольца Бора всегда идут по 2n².'
  }
  if (hasInnerDOrF) {
    return 'Суммы по главному n совпали, но это не значит, что атом заполнялся по Бору. В конфигурации уже есть d- или f-электроны. У меди 4s¹ 3d¹⁰ суммы совпадают именно из-за исключения, а не потому что подоболочек нет.'
  }
  return 'Суммы по главному n совпали: d- и f-электронов ещё нет, и порядок 2n² не сбит. Сверяйте всё равно саму конфигурацию, не только суммы.'
}

function countsDiffer(bohr: PrincipalShell[], principal: PrincipalShell[]): boolean {
  const quantum = new Map(principal.map((shell) => [shell.n, shell.count]))
  if (bohr.some((shell) => (quantum.get(shell.n) ?? 0) !== shell.count)) return true
  return principal.some((shell) => !bohr.some((item) => item.n === shell.n && item.count === shell.count))
}

function modeChip(active: boolean) {
  return `h-9 border px-3 text-sm ${active ? 'border-primary bg-primary text-on-primary' : 'border-border hover:bg-muted'}`
}

function StagePane({ z, electrons, mode }: { z: number; electrons: number; mode: 'bohr' | 'config' }) {
  const element = elementOf(z)
  const schematic = element ? schematicMassNumber(element.z, element.mass, element.massKind) : null
  const neutrons = schematic && element ? Math.max(0, schematic.massNumber - element.z) : z
  return (
    <div className="relative min-h-[420px] border-white/10 xl:border-l">
      <div className="absolute inset-0">
        <ShellCloud z={z} neutrons={neutrons} electrons={electrons} mode={mode} />
      </div>
    </div>
  )
}

function ChemistPlate({ z, electrons, compared = false }: { z: number; electrons: number; compared?: boolean }) {
  const element = elementOf(z)
  const config = configuration(z, electrons)
  const parts = splitCore(config.fills)
  const bohr = bohrShells(electrons)
  const principal = principalShells(config.fills)
  const differ = countsDiffer(bohr, principal)
  const short = shorthand(config.fills)
  const schematic = element ? schematicMassNumber(element.z, element.mass, element.massKind) : null
  return (
    <div className="mt-5 border border-border bg-card p-3">
      <div className="flex items-end justify-between gap-3">
        <p className="font-sans text-4xl leading-none text-primary">{element?.symbol ?? '—'}</p>
        <p className="text-right text-sm">
          {compared ? 'Второй, нейтральный' : 'Этот атом'}
          <span className="mt-1 block text-foreground">{element?.name ?? 'не элемент'}</span>
        </p>
      </div>
      <p className="mt-3 font-mono text-sm leading-6">{short ?? (formatConfig(config.fills) || 'нет электронов')}</p>
      <ValenceBoxes valence={parts.valence} />
      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div>
          <p className="tracking-[0.14em] text-muted-foreground uppercase">Бор, 2n²</p>
          {bohr.map((shell) => (
            <p key={shell.n} className="font-mono">
              n={shell.n} {shell.count}/{shell.capacity}
            </p>
          ))}
        </div>
        <div>
          <p className="tracking-[0.14em] text-muted-foreground uppercase">По конфигурации</p>
          {principal.length === 0 ? <p className="font-mono">нет электронов</p> : null}
          {principal.map((shell) => (
            <p key={shell.n} className="font-mono">
              n={shell.n} {shell.count}
            </p>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm">{shellCountMessage(differ, config.fills.some((fill) => fill.l >= 2 && fill.electrons > 0))}</p>
      {config.overflow > 0 ? <p className="mt-2 text-sm">Не поместилось электронов в оболочки до 7p: {config.overflow}.</p> : null}
      {element && schematic ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {schematic.source === 'abundant'
            ? `Ядро на рисунке — наиболее распространённый изотоп, A = ${schematic.massNumber}, а не округление атомного веса ${element.mass}.`
            : `Для Z = ${element.z} в справочнике нет наиболее распространённого изотопа. На рисунке A = ${schematic.massNumber} из указанной массы. Это не прогноз устойчивости.`}
        </p>
      ) : null}
      {element ? (
        <p className="mt-2 text-sm">
          <Link to={`/lab/structure?e=${element.z}`} className="text-primary">
            Все ячейки {element.symbol} в лаборатории строения
          </Link>
        </p>
      ) : null}
    </div>
  )
}

function ValenceBoxes({ valence }: { valence: Subshell[] }) {
  const shown = valence.filter((item) => item.electrons > 0)
  if (shown.length === 0) return null
  return (
    <div className="mt-3 flex flex-wrap gap-3" aria-label="Валентные ячейки по правилу Хунда">
      {shown.map((sub) => {
        const capacity = SUBSHELLS.find((item) => item.id === sub.id)?.capacity ?? sub.electrons
        const boxes = hundBoxes(sub.electrons, capacity)
        return (
          <div key={sub.id}>
            <p className="font-mono text-xs text-secondary">{sub.id}</p>
            <div className="mt-1 flex gap-1">
              {boxes.map((box, index) => (
                <span key={index} className="flex h-8 w-6 flex-col items-center justify-center border border-primary text-xs leading-none">
                  {box.up ? <span>↑</span> : null}
                  {box.down ? <span>↓</span> : null}
                </span>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Shielding({
  z,
  electrons,
  orbital,
  onOrbital,
}: {
  z: number
  electrons: number
  orbital: string
  onOrbital: (id: string) => void
}) {
  const fills = configuration(z, electrons).fills
  const occupied = fills.map((fill) => fill.id)
  const current = occupied.includes(orbital) ? orbital : occupied[occupied.length - 1]
  const result = current ? slaterShielding(z, fills, current) : null
  if (!current || !result) return null
  return (
    <div className="mt-6 border-t border-border pt-4">
      <h2 className="font-sans text-xl">Что чувствует выбранный электрон</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Zeff = Z − σ по правилам Слейтера. Меняйте орбиталь и смотрите, какие электроны входят в σ и с каким весом.
      </p>
      <label className="mt-3 block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="orbital">
        Электрон на орбитали
      </label>
      <select id="orbital" className="mt-1 h-10 w-full border border-border bg-card px-2" value={current} onChange={(event) => onOrbital(event.target.value)}>
        {occupied.map((id) => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
      <p className="mt-3 font-mono text-sm">Zeff ≈ {result.zEff.toFixed(2)}</p>
      <ul className="mt-2 text-sm text-muted-foreground">
        {result.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">Полуэмпирическая оценка. Не заряд из метода Хартри–Фока и не измеренный заряд.</p>
    </div>
  )
}
