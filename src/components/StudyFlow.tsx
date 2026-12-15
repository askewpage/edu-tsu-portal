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
  const task = topic.task ? taskById(topic.task) : undefined
  const index = topics.findIndex((item) => item.id === topic.id)
  const next = topics[index + 1]
  const solved = task && progress.tasks[task.id]?.ok
  const onward = task && !solved
    ? here === 'task' ? undefined : { to: withFrom(`/practice/${task.id}`, topic.id), label: `К заданию · ${task.title}` }
    : next ? { to: `/topic/${next.id}`, label: `Следующая тема · ${next.title}` } : { to: '/route', label: 'К маршруту' }

  return (
    <nav aria-label="Продолжение маршрута" className="flex flex-wrap items-center justify-between gap-3 border-y border-border bg-card px-5 py-3">
      {here === 'topic' ? <span className="text-sm text-muted-foreground">Дальше по маршруту</span> :
        <Link to={`/topic/${topic.id}`} className="text-sm text-primary hover:underline">← {topic.title}</Link>}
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
