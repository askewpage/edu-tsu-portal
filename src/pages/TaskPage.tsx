import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { NucleusView } from '../components/stage/NucleusView'
import { StudyFlow } from '../components/StudyFlow'
import { Button, Kicker, NumberField } from '../components/ui'
import { topicById } from '../data/topics'
import { taskById, type Task } from '../data/tasks'
import { gradeBuild, gradeConfig, gradeFill, gradeIdentify, gradeLevels, gradeQuantum, gradeSlater, gradeSymbol, gradeTransition, type Grade } from '../physics/grade'
import type { BoxState } from '../physics/orbitals'
import { useProgress } from '../progress/ProgressContext'

export function TaskPage() {
  const { id = '' } = useParams()
  const task = taskById(id)
  if (!task) {
    return (
      <div className="px-8 py-8">
        <h1 className="font-sans text-3xl">Задание не найдено</h1>
        <Link to="/practice" className="mt-3 inline-block text-primary">
          К списку
        </Link>
      </div>
    )
  }
  return <Workbench key={task.id} task={task} />
}

function Workbench({ task }: { task: Task }) {
  const { recordTask, progress } = useProgress()
  const [grade, setGrade] = useState<Grade | null>(null)
  const alertRef = useRef<HTMLParagraphElement>(null)
  const saved = progress.tasks[task.id]

  function publish(next: Grade) {
    setGrade(next)
    recordTask(task.id, next.ok)
    requestAnimationFrame(() => alertRef.current?.focus())
  }

  const topic = topicById(task.topic)
  return (
    <div>
    {topic ? <StudyFlow topic={topic} here="task" /> : null}
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:px-8">
      <div>
        <Kicker>
          Уровень {task.level} · попыток {saved?.attempts ?? 0}
        </Kicker>
        <h1 className="mt-2 font-sans text-4xl text-primary">{task.title}</h1>
        <p className="mt-4 max-w-2xl">{task.prompt}</p>
        <div className="mt-6">
          <TaskBody task={task} onGrade={publish} />
        </div>
        {grade ? (
          <p ref={alertRef} tabIndex={-1} role="alert" className={`mt-6 border-l-4 pl-4 ${grade.ok ? 'border-accent' : 'border-destructive'}`}>
            <span className="block font-sans text-xl">{grade.summary}</span>
            <span className="text-sm text-muted-foreground">{grade.detail}</span>
          </p>
        ) : null}
      </div>
      <aside className="border-border text-sm text-muted-foreground lg:border-l lg:pl-6">
        <p>Ответ проверяется локально. После попытки виден разбор, а не только «верно» или «неверно».</p>
        <Link to="/practice" className="mt-4 inline-block text-primary">
          Все задания
        </Link>
        <p className="mt-4">Ответ закрывает тему. Полоса сверху ведёт к следующей.</p>
      </aside>
    </div>
    {topic && grade?.ok ? <StudyFlow topic={topic} here="task" /> : null}
    </div>
  )
}

function TaskBody({ task, onGrade }: { task: Task; onGrade: (grade: Grade) => void }) {
  if (task.kind === 'build') return <BuildTask task={task} onGrade={onGrade} />
  if (task.kind === 'identify') return <IdentifyTask task={task} onGrade={onGrade} />
  if (task.kind === 'config') return <ConfigTask task={task} onGrade={onGrade} />
  if (task.kind === 'fill') return <FillTask task={task} onGrade={onGrade} />
  if (task.kind === 'quantum') return <QuantumTask task={task} onGrade={onGrade} />
  if (task.kind === 'levels') return <LevelsTask task={task} onGrade={onGrade} />
  if (task.kind === 'slater') return <SlaterTask task={task} onGrade={onGrade} />
  if (task.kind === 'symbol') return <SymbolTask task={task} onGrade={onGrade} />
  return <NumericTask task={task} onGrade={onGrade} />
}

function BuildTask({ task, onGrade }: { task: Extract<Task, { kind: 'build' }>; onGrade: (grade: Grade) => void }) {
  const [protons, setProtons] = useState(1)
  const [neutrons, setNeutrons] = useState(0)
  const [electrons, setElectrons] = useState(1)
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
      <div className="grid gap-3">
        <NumberField label="Протоны" value={protons} min={0} max={118} onChange={setProtons} />
        <NumberField label="Нейтроны" value={neutrons} min={0} max={176} onChange={setNeutrons} />
        <NumberField label="Электроны" value={electrons} min={0} max={140} onChange={setElectrons} />
        <Button tone="accent" onClick={() => onGrade(gradeBuild(protons, neutrons, electrons, task))}>
          Проверить состав
        </Button>
      </div>
      <div className="h-72 bg-viewport">
        <NucleusView quiet protons={protons} neutrons={neutrons} electrons={electrons} />
      </div>
    </div>
  )
}

function IdentifyTask({ task, onGrade }: { task: Extract<Task, { kind: 'identify' }>; onGrade: (grade: Grade) => void }) {
  const [answer, setAnswer] = useState('')
  return (
    <form
      className="max-w-3xl"
      onSubmit={(event) => {
        event.preventDefault()
        onGrade(gradeIdentify(answer, task.protons))
      }}
    >
      <p className="text-sm text-muted-foreground">
        Протоны {task.protons}, нейтроны {task.neutrons}, электроны {task.electrons}.
      </p>
      <label className="mt-3 block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="symbol">
        Элемент
      </label>
      <input id="symbol" value={answer} onChange={(event) => setAnswer(event.target.value)} className="mt-1 h-10 w-full max-w-md border border-border bg-card px-3" />
      <Button tone="accent" type="submit" className="mt-3">
        Проверить элемент
      </Button>
      <div className="mt-4 h-72 bg-viewport">
        <NucleusView quiet protons={task.protons} neutrons={task.neutrons} electrons={task.electrons} />
      </div>
    </form>
  )
}

function ConfigTask({ task, onGrade }: { task: Extract<Task, { kind: 'config' }>; onGrade: (grade: Grade) => void }) {
  const [answer, setAnswer] = useState('')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onGrade(gradeConfig(answer, task.z, task.electrons))
      }}
    >
      <label className="block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="config">
        Конфигурация
      </label>
      <input id="config" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="1s2 2s2 2p4 или [He] 2s2 2p4" className="mt-1 h-10 w-full border border-border bg-card px-3" />
      <Button tone="accent" type="submit" className="mt-3">
        Проверить запись
      </Button>
    </form>
  )
}

function FillTask({ task, onGrade }: { task: Extract<Task, { kind: 'fill' }>; onGrade: (grade: Grade) => void }) {
  const [boxes, setBoxes] = useState<BoxState[]>(() => Array.from({ length: task.boxes }, () => 0 as BoxState))
  useEffect(() => {
    setBoxes(Array.from({ length: task.boxes }, () => 0 as BoxState))
  }, [task.boxes])
  return (
    <div>
      <p className="text-sm text-muted-foreground">Щелчок по ячейке: пусто → ↑ → ↓ → пара ↑↓ → пусто.</p>
      <div className="mt-3 flex gap-3">
        {boxes.map((box, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Орбиталь ${index + 1} подоболочки ${task.subshell}`}
            onClick={() =>
              setBoxes((current) => current.map((item, itemIndex) => (itemIndex === index ? (((item + 1) % 4) as BoxState) : item)))
            }
            className="flex h-16 w-16 items-center justify-center border border-border bg-card text-lg hover:bg-muted"
          >
            {box === 0 ? '' : box === 1 ? '↑' : box === 2 ? '↓' : '↑↓'}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Все стрелки можно перевернуть: проверка смотрит, что неспаренные спины параллельны, а не то, что они смотрят вверх.</p>
      <Button tone="accent" className="mt-3" onClick={() => onGrade(gradeFill(boxes, task.electrons))}>
        Проверить раскладку
      </Button>
    </div>
  )
}

function QuantumTask({ task, onGrade }: { task: Extract<Task, { kind: 'quantum' }>; onGrade: (grade: Grade) => void }) {
  const [n, setN] = useState('')
  const [l, setL] = useState('')
  const [ml, setMl] = useState('')
  const [ms, setMs] = useState('0.5')
  return (
    <form
      className="grid max-w-xl grid-cols-4 gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        onGrade(gradeQuantum({ n: Number(n), l: Number(l), ml: Number(ml), ms: Number(ms) }, task, task.label))
      }}
    >
      {[['n', n, setN], ['l', l, setL], ['mₗ', ml, setMl]].map(([label, value, setter]) => (
        <label key={String(label)} className="text-xs tracking-[0.12em] text-muted-foreground uppercase">
          {label as string}
          <input value={value as string} onChange={(event) => (setter as (value: string) => void)(event.target.value)} className="mt-1 h-10 w-full border border-border bg-card px-2 normal-case" />
        </label>
      ))}
      <label className="text-xs tracking-[0.12em] text-muted-foreground uppercase">
        mₛ
        <select value={ms} onChange={(event) => setMs(event.target.value)} className="mt-1 h-10 w-full border border-border bg-card px-2">
          <option value="0.5">+1/2</option>
          <option value="-0.5">−1/2</option>
        </select>
      </label>
      <Button tone="accent" type="submit" className="col-span-4 mt-2 w-fit">
        Проверить набор
      </Button>
    </form>
  )
}

function LevelsTask({ task, onGrade }: { task: Extract<Task, { kind: 'levels' }>; onGrade: (grade: Grade) => void }) {
  const [nInitial, setNInitial] = useState(1)
  const [nFinal, setNFinal] = useState(1)
  return (
    <div className="grid max-w-md grid-cols-2 gap-3">
      <NumberField label="Начальный n" value={nInitial} min={1} max={8} onChange={setNInitial} />
      <NumberField label="Конечный n" value={nFinal} min={1} max={8} onChange={setNFinal} />
      <Button tone="accent" className="col-span-2 w-fit" onClick={() => onGrade(gradeLevels(nInitial, nFinal, task.nInitial, task.nFinal))}>
        Проверить переход
      </Button>
    </div>
  )
}

function SlaterTask({ task, onGrade }: { task: Extract<Task, { kind: 'slater' }>; onGrade: (grade: Grade) => void }) {
  const [text, setText] = useState('')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const value = Number(text.replace(',', '.').trim())
        onGrade(gradeSlater(value, task.z, task.electrons, task.orbital))
      }}
    >
      <p className="text-sm text-muted-foreground">
        Z = {task.z}, электронов {task.electrons}, орбиталь {task.orbital}.
      </p>
      <label className="mt-3 block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="zeff">
        Ответ, {task.unit}
      </label>
      <input id="zeff" value={text} onChange={(event) => setText(event.target.value)} className="mt-1 h-10 w-48 border border-border bg-card px-3" />
      <Button tone="accent" type="submit" className="mt-3">
        Проверить Zeff
      </Button>
    </form>
  )
}

function SymbolTask({ task, onGrade }: { task: Extract<Task, { kind: 'symbol' }>; onGrade: (grade: Grade) => void }) {
  const [answer, setAnswer] = useState('')
  return (
    <form
      className="max-w-md"
      onSubmit={(event) => {
        event.preventDefault()
        onGrade(gradeSymbol(answer, task.answers, task.explain))
      }}
    >
      <label className="block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="choice">
        Элемент
      </label>
      <input id="choice" value={answer} onChange={(event) => setAnswer(event.target.value)} className="mt-1 h-10 w-full border border-border bg-card px-3" />
      <Button tone="accent" type="submit" className="mt-3">
        Проверить выбор
      </Button>
    </form>
  )
}

function NumericTask({ task, onGrade }: { task: Extract<Task, { kind: 'numeric' }>; onGrade: (grade: Grade) => void }) {
  const [text, setText] = useState('')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const normalized = text.replace(',', '.').trim()
        const value = Number(normalized)
        onGrade(gradeTransition(value, task.nInitial, task.nFinal, task.z, task.ask))
      }}
    >
      <label className="block text-xs tracking-[0.14em] text-muted-foreground uppercase" htmlFor="value">
        Ответ, {task.unit}
      </label>
      <input id="value" value={text} onChange={(event) => setText(event.target.value)} className="mt-1 h-10 w-48 border border-border bg-card px-3" />
      <Button tone="accent" type="submit" className="mt-3">
        Проверить число
      </Button>
    </form>
  )
}
