import { useState } from 'react'
import { Link } from 'react-router-dom'
import { elements } from '../data/elements'
import type { Topic } from '../data/topics'
import { formatConfig, neutralConfig } from '../physics/electrons'
import { spectralLines } from '../physics/hydrogen'
import { ORBITAL_CATALOG } from '../physics/orbitals'
import { OrbitalView } from './OrbitalView'
import { GlossaryText } from './Glossary'
import { EnergyDiagram, SpectrumBar } from './EnergyDiagram'
import { withFrom } from './StudyFlow'
import { NucleusView } from './stage/NucleusView'
import { ShellCloud } from './stage/ShellCloud'
import { StructureCloud } from './stage/StructureCloud'

function choices(items: string[], selected: number, select: (i: number) => void) {
  return <div className="flex flex-wrap gap-2">{items.map((label, i) =>
    <button key={label} type="button" aria-pressed={i === selected} onClick={() => select(i)}
      className="min-h-10 rounded border border-border px-3 py-1 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white">{label}</button>
  )}</div>
}

export function TopicFigure({ topic }: { topic: Topic }) {
  const [choice, select] = useState(0)
  const lab = topic.lab?.to.startsWith('/lab/') ? topic.lab : undefined
  const path = lab?.to.split('?')[0]
  let title: string
  let drawing
  let controls
  let caption: string
  if (path === '/lab/builder') {
    const hydrogen = topic.id === 'isotopes'
    const z = hydrogen ? 1 : 2
    const n = hydrogen ? choice : 2
    title = hydrogen ? 'Два изотопа водорода' : 'Гелий-4'
    drawing = <NucleusView protons={z} neutrons={n} electrons={z} quiet />
    caption = `Протоны · ${z}　Нейтроны · ${n}　Электроны · ${z}. Массовое число A = ${z+n}. Масштаб ядра увеличен.`
    if (hydrogen) controls = choices(['Протий', 'Дейтерий'], choice, select)
  } else if (topic.id === 'shielding' || topic.id === 'multi-electron') {
    const z = choice === 0 ? 3 : 11
    title = 'Экранирование у щелочных металлов'
    controls = choices(['Литий', 'Натрий'], choice, select)
    drawing = <ShellCloud z={z} neutrons={z === 3 ? 4 : 12} electrons={z} mode="config" />
    caption = choice === 0 ? 'У лития одна внутренняя оболочка и внешний электрон 2s.' : 'У натрия две внутренние оболочки. Внешний электрон 3s дальше от ядра и легче удаляется.'
  } else if (path === '/lab/shells') {
    const history = topic.id === 'history-models'
    title = history ? 'Калий в двух моделях' : 'Электронные оболочки натрия'
    controls = choices(history ? ['По ёмкости 2n²', 'По конфигурации'] : ['Атом Na', 'Ион Na⁺'], choice, select)
    drawing = <ShellCloud z={history ? 19 : 11} neutrons={history ? 20 : 12} electrons={history ? 19 : 11-choice} mode={history && !choice ? 'bohr' : 'config'} />
    caption = history ? 'У калия девятнадцатый электрон занимает 4s, хотя вместимость третьей оболочки ещё не исчерпана.' : 'У нейтрального натрия один электрон на третьей оболочке. При образовании Na⁺ он уходит.'
  } else if (path === '/lab/structure') {
    const z = Number(new URLSearchParams(lab?.to.split('?')[1]).get('e')) || 6
    title = 'Занятые орбитали · ' + elements[z-1].name
    drawing = <StructureCloud z={z} preview />
    caption = formatConfig(neutralConfig(z)) + ' · Показаны облака занятых валентных орбиталей. Цвета обозначают типы подоболочек.'
  } else if (path === '/lab/transitions') {
    title = topic.id === 'spectra' ? 'Линии серии Бальмера' : 'Энергетические уровни водорода'
    drawing = topic.id === 'spectra' ? <div className="grid h-full place-items-center"><SpectrumBar lines={spectralLines(2, 1, 7)} onDark /></div> :
      <EnergyDiagram z={1} nInitial={choice + 3} nFinal={2} onPick={n => select(n - 3)} />
    caption = topic.id === 'spectra' ? 'Каждая линия соответствует переходу на уровень n = 2. По горизонтали отложена длина волны.' : 'Выберите начальный уровень по подписи справа. Конечный уровень фиксирован при n = 2.'
  } else if (path === '/lab/periodic') {
    title = topic.id === 'aufbau' ? 'Заполнение 3d и 4s' : 'Радиусы элементов второго периода'
    const metals = elements.slice(22, 25)
    drawing = topic.id === 'aufbau' ? <div className="grid h-full content-center gap-4 px-6 text-slate-100">{metals.map(el => <div key={el.z} className="flex justify-between border-b border-white/20"><b>{el.symbol}</b><span>{el.config.replace('1s2 2s2 2p6 3s2 3p6 ', '[Ar] ')}</span></div>)}</div> :
      <div className="flex h-full items-end gap-1 px-4 py-8 text-center text-xs text-white">{elements.slice(2,10).map(el => <div key={el.z} className="flex h-full flex-1 flex-col justify-end"><span>{el.radiusPm}</span><div className="my-1 bg-electron" style={{height: (el.radiusPm ?? 0) / 2 + '%'}}/><b>{el.symbol}</b></div>)}</div>
    caption = topic.id === 'aufbau' ? 'Сравните хром с соседями по периоду. В основном состоянии хрома пять электронов занимают 3d, один занимает 4s.' : 'Ковалентный радиус, пм. При заполнении второго слоя радиус в целом уменьшается.'
  } else if (topic.id === 'de-broglie') {
    title = 'Длина волны и импульс'
    const wave = Array.from({length: 321}, (_, x) => x + ',' + (70 - 30*Math.sin(x*Math.PI*(choice+1)/80))).join(' ')
    drawing = <svg viewBox="0 0 320 140" className="h-full w-full" aria-label="Синусоида, длина волны обратно пропорциональна импульсу" role="img"><path d="M0 70H320" stroke="#64748b"/><polyline points={wave} fill="none" stroke="#7aa2ff" strokeWidth="2"/></svg>
    controls = choices(['Импульс p', 'Импульс 2p'], choice, select)
    caption = 'При удвоении импульса расстояние между соседними гребнями уменьшается вдвое.'
  } else {
    const specs = ['2pz', '1s', '2s', '3dxy'].map(id => ORBITAL_CATALOG.find(item => item.id === id)!)
    const spec = specs[choice]
    title = 'Орбитали водорода'
    drawing = <OrbitalView orbitalId={spec.id} />
    controls = choices(specs.map(item => item.label), choice, select)
    caption = `${spec.note} Густота точек соответствует вероятности обнаружения электрона.`
  }
  return <figure className="topic-figure overflow-hidden rounded-xl border border-border bg-card">
    <h2 className="px-5 py-3 font-sans text-lg text-primary">{title}</h2>
    <div className="topic-drawing relative bg-viewport">{drawing}</div>
    <figcaption className="grid gap-3 p-5 text-sm text-muted-foreground">
      {controls}<p><GlossaryText text={caption} /></p>
      {lab && <Link className="w-fit font-semibold text-primary underline decoration-border underline-offset-4 hover:decoration-current" to={withFrom(lab.to,topic.id)}>В лабораторию · {lab.label} →</Link>}
    </figcaption>
  </figure>
}
