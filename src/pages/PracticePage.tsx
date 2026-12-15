import { Link } from 'react-router-dom'
import { Kicker } from '../components/ui'
import { topicById } from '../data/topics'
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
  symbol: 'сравнение',
}

export function PracticePage() {
  const { progress } = useProgress()
  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <Kicker>Задания</Kicker>
      <h1 className="mt-2 font-sans text-4xl text-primary">Проверить руками</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Каждое задание проверяет свой шаг: сборка, имя элемента, конфигурация, ячейки Хунда, квантовые числа, линия спектра. Одинаковые карточки с другим числом электронов убраны.
      </p>
      <ol className="mt-6 border-t border-border">
        {tasks.map((task, index) => {
          const result = progress.tasks[task.id]
          const status = result?.ok ? 'зачтено' : result ? 'есть попытка' : 'не начато'
          return (
            <li key={task.id} className="border-b border-border">
              <Link to={`/practice/${task.id}`} className="grid grid-cols-1 items-baseline gap-1 py-3 hover:bg-muted sm:grid-cols-[3rem_7rem_minmax(0,1fr)_8rem_6rem] sm:gap-3">
                <span className="text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                <span className="text-xs tracking-[0.12em] text-muted-foreground uppercase">{kinds[task.kind]}</span>
                <span>
                  <span className="block">{task.title}</span>
                  <span className="text-sm text-muted-foreground">
                    {topicById(task.topic)?.title ?? task.topic} · {difficultyLabel[task.difficulty]}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">уровень {task.level}</span>
                <span className="text-xs tracking-[0.12em] uppercase">{status}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
