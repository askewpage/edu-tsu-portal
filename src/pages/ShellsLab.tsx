import { useEffect, useState } from 'react'
import { AtomStage } from '../components/AtomStage'
import { ElementSelect, Kicker, NumberField } from '../components/ui'
import { elementOf } from '../data/elements'
import { bohrShells, configuration, formatConfig, principalShells, shorthand, slaterShielding, type PrincipalShell } from '../physics/electrons'
import { schematicMassNumber } from '../physics/nucleus'
import { useProgress } from '../progress/ProgressContext'

export function ShellsLab() {
  const { openLab } = useProgress()
  const [z, setZ] = useState(21)
  const [electrons, setElectrons] = useState(21)
  const [orbital, setOrbital] = useState('4s')
  const [compare, setCompare] = useState(false)
  const [z2, setZ2] = useState(26)
  useEffect(() => {
    openLab('shells')
  }, [openLab])

  return (
    <section className="grid min-h-full grid-cols-1 xl:h-full xl:min-h-0 xl:grid-cols-[340px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-border px-6 py-6 xl:border-r">
        <Kicker>Оболочки</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Два разных счёта</h1>
        <p className="mt-3">
          Рисунок — модель Бора: электроны разложены по кольцам ёмкости 2n². Подпись под ним — конфигурация с реальными подоболочками. Это не две половины одного рисунка.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Лаборатория открывается на скандии. У него кольцо M в модели Бора держит 11 электронов, а конфигурация [Ar] 4s² 3d¹ кладёт на n = 3 девять электронов и на n = 4 два.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="h-9 border border-border px-3 text-sm hover:bg-muted" onClick={() => { setZ(21); setElectrons(21) }}>
            Скандий: счёты расходятся
          </button>
          <button type="button" className="h-9 border border-border px-3 text-sm hover:bg-muted" onClick={() => { setZ(8); setElectrons(8) }}>
            Кислород: счёты совпадают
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
        <Shielding z={z} electrons={electrons} orbital={orbital} onOrbital={setOrbital} />
      </div>
      <div className={`grid min-h-[520px] xl:min-h-0 ${compare ? 'xl:grid-cols-2' : 'grid-cols-1'}`}>
        <ShellColumn z={z} electrons={electrons} />
        {compare ? <ShellColumn z={z2} electrons={z2} /> : null}
      </div>
    </section>
  )
}

function shellCountMessage(differ: boolean, hasInnerDOrF: boolean): string {
  if (differ) {
    return 'Счёты разошлись. Так бывает, когда следующий s-уровень заполняется раньше, чем достроена d- или f-подоболочка. Кольца на рисунке этого не показывают: они всегда идут по 2n².'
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

function ShellColumn({ z, electrons }: { z: number; electrons: number }) {
  const element = elementOf(z)
  const config = configuration(z, electrons)
  const bohr = bohrShells(electrons)
  const principal = principalShells(config.fills)
  const differ = countsDiffer(bohr, principal)
  const schematic = element ? schematicMassNumber(element.z, element.mass, element.massKind) : null
  const neutrons = schematic && element ? Math.max(0, schematic.massNumber - element.z) : z
  return (
    <div className="grid min-h-0 grid-rows-[minmax(280px,1fr)_auto] border-border xl:border-l">
      <AtomStage protons={z} neutrons={neutrons} electrons={electrons} />
      <div className="bg-card px-4 py-3 text-sm">
        <p className="font-sans text-lg">{element ? element.name : '—'}</p>
        <div className="mt-2 grid gap-3 md:grid-cols-2">
          <div>
            <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Счёт Бора, 2n² подряд</p>
            <p>{bohr.map((shell) => `${shell.n}:${shell.count}/${shell.capacity}`).join(' · ')}</p>
          </div>
          <div>
            <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Счёт по конфигурации</p>
            <p className="font-mono text-sm">{formatConfig(config.fills) || 'нет электронов'}</p>
            <p className="text-muted-foreground">{shorthand(config.fills) ?? 'без благородного остова'}</p>
            <p>По главному n: {principal.map((shell) => `${shell.n}:${shell.count}`).join(' · ') || '—'}</p>
          </div>
        </div>
        <p className="mt-3">{shellCountMessage(differ, config.fills.some((fill) => fill.l >= 2 && fill.electrons > 0))}</p>
        {config.overflow > 0 ? <p className="mt-2">Не поместилось электронов в оболочки до 7p: {config.overflow}.</p> : null}
        {element && schematic ? (
          <p className="mt-2 text-xs text-muted-foreground">
            {schematic.source === 'abundant'
              ? `Ядро на рисунке — наиболее распространённый изотоп, A = ${schematic.massNumber}, а не округление атомного веса ${element.mass}.`
              : `Для Z = ${element.z} в справочнике нет наиболее распространённого изотопа. На рисунке A = ${schematic.massNumber} из указанной массы. Это не прогноз устойчивости.`}
          </p>
        ) : null}
      </div>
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
