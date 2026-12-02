import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StudyFlow } from '../components/StudyFlow'
import { Kicker } from '../components/ui'
import { levelMeta, topicById, topics } from '../data/topics'
import { FINE_STRUCTURE, SPEED_OF_LIGHT } from '../physics/constants'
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
  const index = topics.findIndex((item) => item.id === topic.id)
  const previous = topics[index - 1]
  const level = levelMeta.find((item) => item.level === topic.level)
  return (
    <div>
    <StudyFlow topic={topic} here="topic" />
    <article className="grid grid-cols-1 gap-10 px-5 py-8 xl:grid-cols-[minmax(0,70ch)_300px] xl:gap-16 xl:px-10">
      <div>
        <Kicker>
          {level?.kicker ?? `Уровень ${topic.level}`} · тема {index + 1} из {topics.length}
        </Kicker>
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
                <span className="block font-mono text-base text-primary">{formula.expr}</span>
                <span className="text-sm text-muted-foreground">{formula.meaning}</span>
              </p>
            ))}
          </div>
        ) : null}
        {topic.id === 'uncertainty' ? <UncertaintyBench /> : null}
        {previous ? (
          <p className="mt-6 text-sm text-muted-foreground">
            Перед этой темой:{' '}
            <Link to={`/topic/${previous.id}`} className="text-primary">
              {previous.title}
            </Link>
            .
          </p>
        ) : null}
      </div>
      <aside className="h-fit border-border xl:sticky xl:top-6 xl:border-l xl:pl-6">
        {topic.limit ? (
          <p className="text-sm">
            <span className="mb-1 block text-xs tracking-[0.14em] text-muted-foreground uppercase">Граница модели</span>
            {topic.limit}
          </p>
        ) : null}
        <p className={`${topic.limit ? 'mt-6' : ''} text-sm text-muted-foreground`}>
          <span className="mb-1 block text-xs tracking-[0.14em] uppercase">Дальше</span>
          {topic.further}
        </p>
      </aside>
    </article>
    <StudyFlow topic={topic} here="topic" />
    </div>
  )
}

function UncertaintyBench() {
  const [picometers, setPicometers] = useState(100)
  const bound = uncertaintyMin(picometers * 1e-12)
  const bohrVelocity = (FINE_STRUCTURE * SPEED_OF_LIGHT) / 1000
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
          Δp ≥ {bound.deltaP.toExponential(2)} кг·м/с. Для электрона это Δv ≥ {(bound.deltaV / 1000).toFixed(0)} км/с. Числа — нижняя граница
          неопределённостей, не результат одного измерения. Скорость на первой боровской орбите водорода — около {bohrVelocity.toFixed(0)} км/с.
          {bound.deltaV / 1000 > bohrVelocity
            ? ' Здесь граница уже выше этой скорости: такой сильно зажатый электрон нельзя считать покоящимся.'
            : ' Пока область шире атома, граница ниже боровской скорости. Сожмите Δx к 53 пм — числа станут одного порядка.'}
        </p>
      ) : null}
      <button type="button" className="mt-3 text-sm text-primary" onClick={() => setPicometers(53)}>
        Поставить около боровского радиуса, 53 пм
      </button>
    </div>
  )
}
