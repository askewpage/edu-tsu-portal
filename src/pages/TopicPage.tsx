import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { GlossaryCard, GlossaryProvider, GlossaryText } from '../components/Glossary'
import { TopicFigure } from '../components/TopicFigure'
import { StudyFlow } from '../components/StudyFlow'
import { Kicker } from '../components/ui'
import { levelMeta, topicById, topics, type Topic } from '../data/topics'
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
  return <Lecture key={topic.id} topic={topic} />
}

function Lecture({ topic }: { topic: Topic }) {
  const index = topics.findIndex(item => item.id === topic.id)
  const level = levelMeta.find(item => item.level === topic.level)

  return (
    <GlossaryProvider>
      <article className="lecture-page">
        <div className="lecture-content">
          <div className="lecture-text">
            <Link to="/route" className="text-sm font-medium text-primary hover:underline">← Маршрут</Link>
            <header className="mt-4">
              <Kicker>{level?.kicker} · Тема {index + 1} из {topics.length}</Kicker>
              <h1 className="mt-2 font-sans text-[clamp(2rem,3vw,2.7rem)] leading-tight text-primary">{topic.title}</h1>
              <p className="lecture-lead"><GlossaryText text={topic.lead} /></p>
            </header>
            <p className="lecture-hint">Выделенные термины можно нажать, чтобы открыть справку.</p>
            <div className="lecture-prose">
              {topic.paragraphs.map(paragraph => <p key={paragraph}><GlossaryText text={paragraph} /></p>)}
              {topic.formulas ? (
                <div className="my-5 border-y border-border py-3">
                  {topic.formulas.map(formula => (
                    <p key={formula.expr} className="mt-3 first:mt-0">
                      <span className="block font-mono text-lg text-primary">{formula.expr}</span>
                      <span className="text-muted-foreground"><GlossaryText text={formula.meaning} /></span>
                    </p>
                  ))}
                </div>
              ) : null}
              <aside className="mt-5 border-l-2 border-border pl-4">
                {topic.limit ? (
                  <div>
                    <span className="mb-1 block text-xs tracking-[0.14em] text-muted-foreground uppercase">Граница модели</span>
                    <p><GlossaryText text={topic.limit} /></p>
                  </div>
                ) : null}
                <div className={topic.limit ? 'mt-4' : ''}>
                  <span className="mb-1 block text-xs tracking-[0.14em] text-muted-foreground uppercase">Дальше</span>
                  <p className="text-muted-foreground">{topic.further}</p>
                </div>
              </aside>
            </div>
          </div>
          <div className="lecture-visual">
            <TopicFigure topic={topic} />
          </div>
        </div>
        <GlossaryCard />
        <StudyFlow topic={topic} here="topic" />
      </article>
    </GlossaryProvider>
  )
}
