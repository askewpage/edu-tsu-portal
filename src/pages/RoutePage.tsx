import { Link } from 'react-router-dom'
import { Button, Kicker } from '../components/ui'
import { levelMeta, topicDone, topics, type Topic } from '../data/topics'
import { useProgress } from '../progress/ProgressContext'
import type { Progress } from '../progress/store'

type StepState = 'done' | 'opened' | 'ahead'

function stepState(topic: Topic, progress: Progress): StepState {
  if (topicDone(topic, progress)) return 'done'
  const attempted = topic.task ? progress.tasks[topic.task] !== undefined : false
  if (progress.topics.includes(topic.id) || attempted) return 'opened'
  return 'ahead'
}

function Mark({ state }: { state: StepState }) {
  if (state === 'done') {
    return (
      <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-on-accent" aria-label="Пройдено">
        <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
          <path d="M3 8.2 6.3 11.5 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </span>
    )
  }
  if (state === 'opened') {
    return (
      <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-primary" aria-label="Тема открыта, шаг ещё не закрыт">
        <span className="h-2.5 w-2.5 rounded-full bg-primary" />
      </span>
    )
  }
  return <span className="h-8 w-8 rounded-full border border-border bg-card" aria-label="Ещё не открыта" />
}

export function RoutePage() {
  const { progress, reset } = useProgress()
  const doneCount = topics.filter((topic) => stepState(topic, progress) === 'done').length

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
      <Kicker>Маршрут</Kicker>
      <h1 className="mt-2 font-sans text-4xl text-primary">Три контура, один атом</h1>
      <p className="mt-4 text-muted-foreground">
        Выберите тему. Внутри — объяснение, модель и связанная с ними практика. Тема с заданием засчитывается после верного ответа, остальные — при открытии.
      </p>
      <p className="mt-3 text-sm">
        Пройдено {doneCount} из {topics.length}
      </p>
      <progress aria-label="Пройденные темы" className="mt-1 block h-2 w-full accent-accent" value={doneCount} max={topics.length} />
      <nav aria-label="Уровни маршрута" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-primary underline underline-offset-4">
        {levelMeta.map(level => <a key={level.level} href={`#level-${level.level}`}>{level.title}</a>)}
      </nav>
      {levelMeta.map((level) => {
        const group = topics.filter((topic) => topic.level === level.level)
        const closed = group.filter((topic) => stepState(topic, progress) === 'done').length
        return (
          <section id={`level-${level.level}`} key={level.level} className="mt-10">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-sans text-2xl">
                0{level.level} {level.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {closed}/{group.length} · {level.kicker}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">{level.text}</p>
            <ol className="mt-4">
              {group.map((topic, index) => {
                const state = stepState(topic, progress)
                return (
                  <li key={topic.id} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-4">
                    <div className="flex flex-col items-center">
                      <Mark state={state} />
                      {index < group.length - 1 ? <span className="w-px flex-1 bg-border" /> : null}
                    </div>
                    <Link to={`/topic/${topic.id}`} className="mb-3 rounded-lg border border-border bg-card px-4 py-3 hover:bg-muted">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className="font-sans text-lg text-foreground">{topic.title}</span>
                        <span className="text-xs tracking-[0.12em] text-muted-foreground uppercase">
                          {state === 'done' ? 'закрыто' : state === 'opened' ? 'в работе' : 'впереди'}
                        </span>
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">{topic.lead}</span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
      <Button className="mt-4" onClick={() => { if (window.confirm('Сбросить все пройденные темы и ответы на этом устройстве?')) reset() }}>
        Сбросить локальный прогресс
      </Button>
    </div>
  )
}
