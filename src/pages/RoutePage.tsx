import { Link } from 'react-router-dom'
import { Kicker } from '../components/ui'
import { levelMeta, topics } from '../data/topics'
import { useProgress } from '../progress/ProgressContext'
import { Button } from '../components/ui'

export function RoutePage() {
  const { progress, reset } = useProgress()
  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <Kicker>Маршрут</Kicker>
      <h1 className="mt-2 font-sans text-4xl text-primary">Три контура, один атом</h1>
      <p className="mt-4 text-muted-foreground">
        Разделы не закрыты замком. Отметка появляется, когда тема открыта. Порядок ниже — рекомендуемая последовательность, не игровой уровень.
      </p>
      {levelMeta.map((level) => (
        <section key={level.level} className="mt-10">
          <h2 className="font-sans text-2xl">
            0{level.level} {level.title}
          </h2>
          <p className="text-sm text-muted-foreground">{level.kicker}</p>
          <ol className="mt-3 border-t border-border">
            {topics
              .filter((topic) => topic.level === level.level)
              .map((topic, index) => {
                const opened = progress.topics.includes(topic.id)
                return (
                  <li key={topic.id} className="border-b border-border">
                    <Link to={`/topic/${topic.id}`} className="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-baseline gap-3 py-3 hover:bg-muted">
                      <span className="text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                      <span>
                        <span className="block text-foreground">{topic.title}</span>
                        <span className="text-sm text-muted-foreground">{topic.lead}</span>
                      </span>
                      <span className="text-xs tracking-[0.12em] text-muted-foreground uppercase">{opened ? 'открыта' : 'впереди'}</span>
                    </Link>
                  </li>
                )
              })}
          </ol>
        </section>
      ))}
      <Button className="mt-8" onClick={reset}>
        Сбросить локальный прогресс
      </Button>
    </div>
  )
}
