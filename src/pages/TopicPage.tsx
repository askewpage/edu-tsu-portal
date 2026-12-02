import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Kicker } from '../components/ui'
import { topicById } from '../data/topics'
import { taskById } from '../data/tasks'
import { uncertaintyMin } from '../physics/orbitals'
import { useProgress } from '../progress/ProgressContext'

export function TopicPage() {
  const { id = '' } = useParams()
  const topic = topicById(id)
  const { openTopic } = useProgress()
  useEffect(() => {
    if (topic) openTopic(topic.id)
  }, [topic, openTopic])

  if (!topic) {
    return (
      <div className="px-8 py-8">
        <h1 className="font-sans text-3xl">Такой темы нет</h1>
        <Link to="/route" className="mt-4 inline-block text-primary">
          Вернуться к маршруту
        </Link>
      </div>
    )
  }
  const task = topic.task ? taskById(topic.task) : undefined
  return (
    <article className="grid grid-cols-[minmax(0,70ch)_300px] gap-16 px-10 py-8">
      <div>
        <Kicker>Уровень {topic.level}</Kicker>
        <h1 className="mt-2 font-sans text-4xl text-primary">{topic.title}</h1>
        <p className="mt-4 text-lg leading-8">{topic.lead}</p>
        {topic.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 24)} className="mt-4">
            {paragraph}
          </p>
        ))}
        {topic.formulas ? (
          <div className="mt-6 border-y border-border py-4">
            {topic.formulas.map((formula) => (
              <p key={formula.expr} className="mt-3 first:mt-0">
                <span className="block text-base text-primary">{formula.expr}</span>
                <span className="text-sm text-muted-foreground">{formula.meaning}</span>
              </p>
            ))}
          </div>
        ) : null}
        {topic.id === 'uncertainty' ? <UncertaintyBench /> : null}
      </div>
      <aside className="sticky top-6 h-fit border-l border-border pl-6">
        {topic.limit ? (
          <p className="text-sm">
            <span className="mb-1 block text-xs tracking-[0.14em] text-muted-foreground uppercase">Граница модели</span>
            {topic.limit}
          </p>
        ) : null}
        {topic.lab ? (
          <Link to={topic.lab.to} className="mt-6 flex h-10 items-center bg-primary px-3 text-sm text-on-primary">
            {topic.lab.label}
          </Link>
        ) : null}
        {task ? (
          <Link to={`/practice/${task.id}`} className="mt-3 flex h-10 items-center border border-border px-3 text-sm hover:bg-muted">
            Задание: {task.title}
          </Link>
        ) : null}
        <p className="mt-6 text-sm text-muted-foreground">
          <span className="mb-1 block text-xs tracking-[0.14em] uppercase">Дальше</span>
          {topic.further}
        </p>
      </aside>
    </article>
  )
}

function UncertaintyBench() {
  const [picometers, setPicometers] = useState(100)
  const bound = uncertaintyMin(picometers * 1e-12)
  return (
    <div className="mt-8 border border-border p-4">
      <h2 className="font-sans text-xl">Нижняя граница Δp</h2>
      <label className="mt-3 block text-sm" htmlFor="dx">
        Δx = {picometers} пм
      </label>
      <input
        id="dx"
        type="range"
        min={20}
        max={1000}
        value={picometers}
        onChange={(event) => setPicometers(Number(event.target.value))}
        className="mt-2 w-full accent-primary"
      />
      {bound ? (
        <p className="mt-3 text-sm">
          Δp ≥ {bound.deltaP.toExponential(2)} кг·м/с. Для электрона это Δv ≥ {(bound.deltaV / 1000).toFixed(0)} км/с. Числа — граница
          неопределённостей, не результат одного измерения.
        </p>
      ) : null}
    </div>
  )
}
