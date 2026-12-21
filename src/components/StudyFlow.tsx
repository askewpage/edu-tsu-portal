import { CaretLeftIcon as CaretLeft } from '@phosphor-icons/react/CaretLeft'
import { CaretRightIcon as CaretRight } from '@phosphor-icons/react/CaretRight'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { levelMeta, topicById, topicDone, topics, type Topic } from '../data/topics'
import { taskById } from '../data/tasks'
import { useProgress } from '../progress/ProgressContext'
import type { Progress } from '../progress/store'

export const labTrail = [
  { to: '/lab/builder', label: 'Конструктор', hint: 'ядро и облако электронов' },
  { to: '/lab/shells', label: 'Оболочки', hint: 'Бор против конфигурации' },
  { to: '/lab/structure', label: 'Строение', hint: 'формы занятых орбиталей' },
  { to: '/lab/orbitals', label: 'Орбитали', hint: 'электронные облака' },
  { to: '/lab/transitions', label: 'Переходы', hint: 'уровни и линия спектра' },
  { to: '/lab/periodic', label: 'Таблица', hint: 'радиус, I, χ' },
] as const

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
  const candidates = topics.filter(topic => labPathOf(topic.lab?.to ?? '') === labPath)
  const withTask = candidates.find((topic) => topic.task && !topicDone(topic, progress))
  return withTask ?? candidates.find((topic) => !topicDone(topic, progress)) ?? candidates[candidates.length - 1]
}

export function StudyFlow({ topic, here }: { topic: Topic; here: 'topic' | 'lab' | 'task' }) {
  const { progress } = useProgress()
  const navigate = useNavigate()
  const task = topic.task ? taskById(topic.task) : undefined
  const index = topics.findIndex((item) => item.id === topic.id)
  const previous = topics[index - 1]
  const next = topics[index + 1]
  const solved = task && progress.tasks[task.id]?.ok
  const onward = task && !solved
    ? here === 'task' ? undefined : { to: withFrom(`/practice/${task.id}`, topic.id), label: `К заданию · ${task.title}` }
    : next ? { to: `/topic/${next.id}`, label: `Следующая тема · ${next.title}` } : { to: '/route', label: 'К маршруту' }

  if (here === 'topic') {
    return (
      <nav className="lecture-navigation" aria-label="Навигация по темам">
        <Link className="lecture-nav-button lecture-prev" to={previous ? `/topic/${previous.id}` : '/route'}
          aria-label={previous ? `Предыдущая тема: ${previous.title}` : 'К маршруту'} title={previous?.title ?? 'Маршрут'}>
          <CaretLeft size={18} aria-hidden /> {previous ? 'Назад' : 'Маршрут'}
        </Link>
        <div className="lecture-topic-picker">
          <label htmlFor="lecture-topic-select" className="sr-only">Перейти к теме</label>
          <select id="lecture-topic-select" value={topic.id} onChange={event => navigate(`/topic/${event.target.value}`)}>
            {levelMeta.map(level => <optgroup key={level.level} label={level.title}>
              {topics.filter(item => item.level === level.level).map(item => (
                <option key={item.id} value={item.id}>{topics.indexOf(item) + 1}. {item.title}</option>
              ))}
            </optgroup>)}
          </select>
        </div>
        {task && !solved ? <Link className="lecture-nav-button lecture-task" to={withFrom(`/practice/${task.id}`, topic.id)}>К заданию</Link> : null}
        <Link className="lecture-nav-button lecture-next" to={next ? `/topic/${next.id}` : '/route'}
          aria-label={next ? `Следующая тема: ${next.title}` : 'К маршруту'} title={next?.title ?? 'Маршрут'}>
          {next ? 'Далее' : 'Маршрут'} <CaretRight size={18} aria-hidden />
        </Link>
      </nav>
    )
  }

  return (
    <nav aria-label="Продолжение маршрута" className={`${here === 'lab' ? 'lab-navigation ' : ''}flex flex-wrap items-center justify-between gap-3 border-y border-border bg-card px-5 py-3`}>
      <Link to={`/topic/${topic.id}`} className="text-sm text-primary hover:underline">← {topic.title}</Link>
      {onward && <Link to={onward.to} className="rounded bg-primary px-4 py-2 text-sm text-on-primary">{onward.label} →</Link>}
    </nav>
  )
}

export function LabFlow({ labPath }: { labPath: string }) {
  const [params] = useSearchParams()
  const { progress } = useProgress()
  const topic = resolveLabTopic(params.get('from'), labPath, progress)
  return topic ? <StudyFlow topic={topic} here="lab" /> : null
}
