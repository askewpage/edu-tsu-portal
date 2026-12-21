import { Link } from 'react-router-dom'
import { CompletionBadge, Kicker } from '../components/ui'
import { levelMeta, topicById } from '../data/topics'
import { difficultyLabel, tasks } from '../data/tasks'
import { useProgress } from '../progress/ProgressContext'

const kinds: Record<string, string> = {
  build: 'сборка',
  identify: 'элемент',
  config: 'конфигурация',
  fill: 'ячейки',
  quantum: 'числа',
  levels: 'уровни',
  numeric: 'расчёт',
  slater: 'Zeff',
  symbol: 'выбор',
}

export function PracticePage() {
  const { progress } = useProgress()
  return (
    <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
      <Kicker>Задания</Kicker>
      <h1 className="mt-2 font-sans text-4xl text-primary">Практика по уровням</h1>
      <p className="mt-3 max-w-prose text-muted-foreground">Выберите задание по своей теме. После проверки вы увидите разбор ответа и сможете попробовать ещё раз.</p>
      {levelMeta.map(level => {
        const group = tasks.filter(task => task.level === level.level)
        const solved = group.filter(task => progress.tasks[task.id]?.ok).length
        return <section key={level.level} className="mt-8">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-sans text-2xl text-primary">{level.title}</h2>
            <span className="text-sm text-muted-foreground">Решено {solved}/{group.length}</span>
          </div>
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {group.map(task => {
              const result = progress.tasks[task.id]
              return <li key={task.id}>
                <Link to={`/practice/${task.id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-muted">
                  <div>
                    <span className="block font-sans text-lg text-primary">{task.title}</span>
                    <span className="text-sm text-muted-foreground">{topicById(task.topic)?.title} · {kinds[task.kind]} · {difficultyLabel[task.difficulty]}</span>
                  </div>
                  {result?.ok ? <CompletionBadge /> : <span className="text-sm text-muted-foreground">{result ? 'Есть попытка' : 'К заданию →'}</span>}
                </Link>
              </li>
            })}
          </ul>
        </section>
      })}
    </div>
  )
}
