import { Link, useSearchParams } from 'react-router-dom'
import { topicById, topicDone, topics, type Topic } from '../data/topics'
import { taskById } from '../data/tasks'
import { useProgress } from '../progress/ProgressContext'
import type { Progress } from '../progress/store'

export const labTrail = [
  { to: '/lab/builder', label: 'Конструктор', hint: 'ядро и облако электронов' },
  { to: '/lab/shells', label: 'Оболочки', hint: 'Бор против конфигурации' },
  { to: '/lab/structure', label: 'Строение', hint: 'формы занятых орбиталей' },
  { to: '/lab/orbitals', label: 'Орбитали', hint: 'одна волна ψ' },
  { to: '/lab/transitions', label: 'Переходы', hint: 'уровни и линия спектра' },
  { to: '/lab/periodic', label: 'Таблица', hint: 'радиус, I, χ' },
] as const

const LAB_TOPICS: Record<string, string[]> = {
  '/lab/builder': ['what-is-atom', 'nucleus', 'particles', 'z-and-a', 'isotopes', 'ions'],
  '/lab/shells': ['shells', 'history-models', 'shielding', 'multi-electron'],
  '/lab/structure': ['configurations', 'pauli', 'hund', 'spin'],
  '/lab/orbitals': ['orbital-shapes', 'wavefunction', 'schrodinger', 'probability-orbitals'],
  '/lab/transitions': ['transitions', 'spectra'],
  '/lab/periodic': ['periodic-intro', 'periodic-properties', 'aufbau'],
}

export function withFrom(to: string, topicId: string): string {
  const [path, query = ''] = to.split('?')
  const params = new URLSearchParams(query)
  params.set('from', topicId)
  return `${path}?${params.toString()}`
}

function labPathOf(to: string): string {
  return to.split('?')[0]
}

export function resolveLabTopic(from: string | null, labPath: string, progress: Progress): Topic | undefined {
  const requested = from ? topicById(from) : undefined
  if (requested && labPathOf(requested.lab?.to ?? '') === labPath) return requested
  const ids = LAB_TOPICS[labPath] ?? []
  const candidates = ids.map((id) => topicById(id)).filter((topic): topic is Topic => topic !== undefined)
  const withTask = candidates.find((topic) => topic.task && !topicDone(topic, progress))
  return withTask ?? candidates.find((topic) => !topicDone(topic, progress)) ?? candidates[candidates.length - 1]
}

export function StudyFlow({ topic, here }: { topic: Topic; here: 'topic' | 'lab' | 'task' }) {
  const { progress } = useProgress()
  const task = topic.task ? taskById(topic.task) : undefined
  const index = topics.findIndex((item) => item.id === topic.id)
  const next = topics[index + 1]
  const hasLab = Boolean(topic.lab && labPathOf(topic.lab.to).startsWith('/lab/'))
  const read = progress.topics.includes(topic.id)
  const labOpened = hasLab && topic.lab ? progress.labs.includes(labPathOf(topic.lab.to).split('/').pop() ?? '') : false
  const solved = task ? progress.tasks[task.id]?.ok === true : false
  const steps = [
    { id: 'topic', label: 'Тема', to: `/topic/${topic.id}`, done: read, current: here === 'topic' },
    ...(hasLab && topic.lab
      ? [{ id: 'lab', label: 'Лаборатория', to: withFrom(topic.lab.to, topic.id), done: labOpened, current: here === 'lab' }]
      : []),
    ...(task
      ? [{ id: 'task', label: 'Задание', to: `/practice/${task.id}?from=${topic.id}`, done: solved, current: here === 'task' }]
      : []),
  ]
  const onward = nextStop(topic, here, {
    hasLab,
    labOpened,
    solved,
    nextId: next?.id,
    nextTitle: next?.title,
    taskTitle: task?.title,
    taskId: task?.id,
  })

  return (
    <nav className="border-b border-border bg-card px-4 py-2" aria-label={`Ход темы «${topic.title}»`}>
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">Тема → лаборатория → задание → следующая тема</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          {steps.map((step, stepIndex) => (
            <li key={step.id} className="flex items-center gap-2">
              {stepIndex > 0 ? <span className="text-muted-foreground" aria-hidden="true">→</span> : null}
              <Link to={step.to} aria-current={step.current ? 'step' : undefined} className={step.current ? 'text-primary' : 'text-foreground'}>
                {step.done ? '✓ ' : ''}
                {step.label}
              </Link>
            </li>
          ))}
        </ol>
        {onward ? (
          <Link to={onward.to} className="ml-auto inline-flex h-9 items-center bg-primary px-3 text-sm text-on-primary">
            {onward.label}
          </Link>
        ) : (
          <span className="ml-auto text-sm text-muted-foreground">Следующая тема откроется после верного ответа</span>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{topic.title}</p>
    </nav>
  )
}

function nextStop(
  topic: Topic,
  here: 'topic' | 'lab' | 'task',
  state: { hasLab: boolean; labOpened: boolean; solved: boolean; nextId?: string; nextTitle?: string; taskTitle?: string; taskId?: string },
): { to: string; label: string } | null {
  if (here === 'topic' && state.hasLab && topic.lab && !state.labOpened) {
    return { to: withFrom(topic.lab.to, topic.id), label: topic.lab.label }
  }
  if (here !== 'task' && state.taskId && !state.solved) {
    return { to: `/practice/${state.taskId}?from=${topic.id}`, label: `Задание: ${state.taskTitle}` }
  }
  if (state.nextId && (here !== 'task' || state.solved || !state.taskId)) {
    return { to: `/topic/${state.nextId}`, label: `Следующая тема: ${state.nextTitle}` }
  }
  if (!state.nextId && (here !== 'task' || state.solved || !state.taskId)) {
    return { to: '/route', label: 'К маршруту' }
  }
  return null
}

export function LabFlow({ labPath }: { labPath: string }) {
  const [params] = useSearchParams()
  const { progress } = useProgress()
  const topic = resolveLabTopic(params.get('from'), labPath, progress)
  return (
    <>
      {topic ? labPathOf(topic.lab?.to ?? '') === labPath ? <StudyFlow topic={topic} here="lab" /> : <InstrumentBar topic={topic} /> : null}
      <LabTrail current={labPath} />
    </>
  )
}

function LabTrail({ current }: { current: string }) {
  return (
    <nav aria-label="Порядок лабораторий" className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border px-4 py-2 text-xs">
      {labTrail.map((item, index) => (
        <span key={item.to} className="flex items-center gap-2">
          {index > 0 ? <span className="text-muted-foreground">→</span> : null}
          <Link to={item.to} aria-current={item.to === current ? 'page' : undefined} className={item.to === current ? 'text-primary' : 'text-muted-foreground'}>
            {item.label}
          </Link>
        </span>
      ))}
    </nav>
  )
}

function InstrumentBar({ topic }: { topic: Topic }) {
  const task = topic.task ? taskById(topic.task) : undefined
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-card px-4 py-2 text-sm">
      <span className="text-muted-foreground">Общая лаборатория. Ближайший шаг курса:</span>
      <Link to={`/topic/${topic.id}`} className="text-primary">
        {topic.title}
      </Link>
      {topic.lab ? (
        <Link to={withFrom(topic.lab.to, topic.id)} className="text-primary">
          {topic.lab.label}
        </Link>
      ) : null}
      {task ? (
        <Link to={`/practice/${task.id}?from=${topic.id}`} className="text-primary">
          Задание: {task.title}
        </Link>
      ) : null}
    </div>
  )
}
