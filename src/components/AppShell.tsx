import { NavLink, Outlet } from 'react-router-dom'
import { topics } from '../data/topics'
import { useProgress } from '../progress/ProgressContext'

const links = [
  ['/', 'Обсерватория'],
  ['/route', 'Маршрут'],
  ['/practice', 'Задания'],
  ['/sources', 'Источники'],
] as const

const labs = [
  ['/lab/builder', 'Конструктор', 'нуклид: A сверху, Z снизу'],
  ['/lab/shells', 'Оболочки', 'кольца Бора против конфигурации'],
  ['/lab/structure', 'Строение', 'формула и ячейки Хунда'],
  ['/lab/orbitals', 'Орбитали', 'форма |ψ|², не траектория'],
  ['/lab/transitions', 'Переходы', 'уровни и линия спектра'],
  ['/lab/periodic', 'Таблица', 'радиус, I, χ'],
] as const

export function AppShell() {
  const { progress } = useProgress()
  const solved = Object.values(progress.tasks).filter((task) => task.ok).length
  return (
    <div className="flex h-dvh min-h-0 flex-col bg-background lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-border lg:h-full lg:w-60 lg:border-r lg:border-b-0">
        <div className="flex items-baseline justify-between gap-4 px-5 pt-4 lg:block">
          <NavLink to="/" end className="font-sans text-lg text-primary">
            АТОМ
          </NavLink>
          <p className="pb-2 text-xs text-muted-foreground lg:px-0">
            открыто {progress.topics.length}/{topics.length} · решено {solved}
          </p>
        </div>
        <nav aria-label="Разделы" className="flex flex-wrap gap-1 px-3 pb-3 lg:min-h-0 lg:flex-1 lg:flex-col lg:flex-nowrap lg:overflow-y-auto lg:pb-6">
          <p className="hidden px-2 pt-3 text-[11px] tracking-[0.14em] text-muted-foreground uppercase lg:block">Курс</p>
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `rounded-sm px-2 py-2 text-sm ${isActive ? 'nav-current' : 'text-foreground hover:bg-muted'}`}
            >
              {label}
            </NavLink>
          ))}
          <p className="hidden px-2 pt-5 text-[11px] tracking-[0.14em] text-muted-foreground uppercase lg:block">Лаборатории</p>
          {labs.map(([to, label, hint]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `rounded-sm px-2 py-2 ${isActive ? 'nav-current' : 'text-foreground hover:bg-muted'}`}
            >
              {({ isActive }) => (
                <>
                  <span className="block font-sans text-sm">{label}</span>
                  <span className={`hidden text-[11px] lg:block ${isActive ? 'text-white/80' : 'text-muted-foreground'}`}>{hint}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-h-0 min-w-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
