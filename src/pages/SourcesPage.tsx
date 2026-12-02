import { Kicker } from '../components/ui'

const sources = [
  {
    title: 'CODATA 2018',
    text: 'Фундаментальные константы: h, e, c, массы электрона, протона и нейтрона, постоянная Ридберга, боровский радиус. Значения h, e и c точные по определениям СИ.',
  },
  {
    title: 'NIST Atomic Spectra Database',
    text: 'Линии и уровни атомов. Вакуумная Hα водорода лежит около 656,46 нм; школьные 656,3 нм обычно относятся к воздуху.',
  },
  {
    title: 'IUPAC',
    text: 'Атомные веса, символы, нумерация групп 1–18. Стандартный атомный вес — среднее по природной смеси, а не масса собранного нуклида.',
  },
  {
    title: 'Periodic-Table-JSON, Bowserinator',
    text: 'Сводка конфигураций, ковалентных радиусов, электроотрицательностей Полинга и первых энергий ионизации, собранная по открытым таблицам. Пустая клетка на сайте означает отсутствие значения в этой сводке.',
  },
  {
    title: 'NNDC / Live Chart of Nuclides',
    text: 'Карта нуклидов для проверки изотопов. Список наиболее распространённых A в конструкторе не заменяет её и не предсказывает период полураспада.',
  },
]

const books = [
  'Е. В. Шпольский. Атомная физика. Т. 1–2.',
  'Д. В. Сивухин. Общий курс физики. Т. V. Атомная и ядерная физика.',
  'И. В. Савельев. Курс общей физики. Квантовая оптика и атомная физика.',
  'D. J. Griffiths. Introduction to Quantum Mechanics.',
  'B. H. Bransden, C. J. Joachain. Physics of Atoms and Molecules.',
]

export function SourcesPage() {
  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <Kicker>Источники</Kicker>
      <h1 className="mt-2 font-sans text-4xl text-primary">На чём держится расчёт</h1>
      <p className="mt-4 text-muted-foreground">
        Формулы в лабораториях считаются в браузере из констант и аналитических выражений. Справочные свойства элементов не выдуманы интерфейсом: где числа нет, клетка пустая.
      </p>
      <ul className="mt-8 border-t border-border">
        {sources.map((source) => (
          <li key={source.title} className="border-b border-border py-4">
            <h2 className="font-sans text-xl">{source.title}</h2>
            <p className="text-sm text-muted-foreground">{source.text}</p>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 font-sans text-2xl">Учебники</h2>
      <ul className="mt-3 list-disc pl-5 text-sm">
        {books.map((book) => (
          <li key={book}>{book}</li>
        ))}
      </ul>
      <h2 className="mt-10 font-sans text-2xl">Что модель сознательно не делает</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        <li>Кольца Бора не масштабированы как радиусы орбит и не являются орбиталями.</li>
        <li>Формула Вайцзеккера — оценка капли с указанными коэффициентами, не измеренная энергия связи.</li>
        <li>Правила Слейтера дают учебный Zeff, не результат Хартри–Фока.</li>
        <li>Спектр посчитан для одного электрона. Нейтральный гелий так описывать нельзя.</li>
        <li>Тонкая структура, лэмбовский сдвиг и правила интенсивностей в числовой ответ не входят.</li>
        <li>Цвет линии — условное восприятие, не расчёт CIE.</li>
      </ul>
    </div>
  )
}
