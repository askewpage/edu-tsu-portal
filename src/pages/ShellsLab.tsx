import { useEffect, useState } from 'react'
import { AtomStage } from '../components/AtomStage'
import { ElementSelect, Kicker, NumberField } from '../components/ui'
import { elementOf } from '../data/elements'
import { bohrShells, configuration, formatConfig, principalShells, shorthand, slaterShielding } from '../physics/electrons'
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
    <section className="grid h-full min-h-0 grid-cols-[340px_minmax(0,1fr)]">
      <div className="min-h-0 overflow-auto border-r border-border px-6 py-6">
        <Kicker>Оболочки</Kicker>
        <h1 className="mt-2 font-sans text-3xl text-primary">Два разных счёта</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Слева схема Бора заполняет уровни по 2n² подряд. Справа — реальные подоболочки. У скандия эти картины уже расходятся.
        </p>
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
          Сравнить со вторым элементом
        </label>
        {compare ? (
          <div className="mt-3">
            <ElementSelect z={z2} label="Второй элемент" onChange={setZ2} />
          </div>
        ) : null}
        <Shielding z={z} electrons={electrons} orbital={orbital} onOrbital={setOrbital} />
      </div>
      <div className={`grid min-h-0 ${compare ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <ShellColumn z={z} electrons={electrons} />
        {compare ? <ShellColumn z={z2} electrons={z2} /> : null}
      </div>
    </section>
  )
}

function ShellColumn({ z, electrons }: { z: number; electrons: number }) {
  const element = elementOf(z)
  const config = configuration(z, electrons)
  const bohr = bohrShells(electrons)
  const principal = principalShells(config.fills)
  return (
    <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_auto] border-l border-border">
      <AtomStage protons={z} neutrons={element ? Math.max(0, Math.round(element.mass) - z) : z} electrons={electrons} />
      <div className="bg-card px-4 py-3 text-sm">
        <p className="font-sans text-lg">{element ? element.name : '—'}</p>
        <p>{formatConfig(config.fills) || 'нет электронов'}</p>
        <p className="text-muted-foreground">{shorthand(config.fills) ?? 'без благородного остова'}</p>
        <p className="mt-2">Бор, по оболочкам: {bohr.map((shell) => `${shell.n}:${shell.count}`).join(' · ')}</p>
        <p>По главному n из конфигурации: {principal.map((shell) => `${shell.n}:${shell.count}`).join(' · ') || '—'}</p>
        {config.overflow > 0 ? <p>Не поместилось электронов: {config.overflow}.</p> : null}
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
      <h2 className="font-sans text-xl">Слейтер, Zeff</h2>
      <label className="mt-2 block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="orbital">
        Электрон на орбитали
      </label>
      <select id="orbital" className="mt-1 h-10 w-full border border-border bg-card px-2" value={current} onChange={(event) => onOrbital(event.target.value)}>
        {occupied.map((id) => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
      <p className="mt-3 text-sm">Zeff ≈ {result.zEff.toFixed(2)}</p>
      <ul className="mt-2 text-xs text-muted-foreground">
        {result.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">Полуэмпирическая оценка. Не заряд из метода Хартри–Фока.</p>
    </div>
  )
}
