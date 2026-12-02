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
  ['/lab/builder', 'Конструктор', 'частицы, Z, A, ион'],
  ['/lab/shells', 'Оболочки', 'Бор и конфигурация'],
  ['/lab/orbitals', 'Орбитали', 'плотность и r²R²'],
  ['/lab/transitions', 'Переходы', 'фотон и спектр'],
  ['/lab/periodic', 'Таблица', 'радиус, I, χ'],
] as const

export function AppShell() {
  const { progress } = useProgress()
  const solved = Object.values(progress.tasks).filter((task) => task.ok).length
  return (
    <div className="flex h-screen min-w-[1180px] bg-background">
      <aside className="flex w-60 shrink-0 flex-col border-r border-border">
        <NavLink to="/" end className="px-5 pt-4 font-sans text-lg text-primary">
          АТОМ
        </NavLink>
        <p className="px-5 pb-2 text-xs text-muted-foreground">
          темы {progress.topics.length}/{topics.length} · решено {solved}
        </p>
        <nav aria-label="Разделы" className="flex min-h-0 flex-1 flex-col gap-1 overflow-auto px-3 pb-6">
          <p className="px-2 pt-3 text-[11px] tracking-[0.14em] text-muted-foreground uppercase">Курс</p>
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
          <p className="px-2 pt-5 text-[11px] tracking-[0.14em] text-muted-foreground uppercase">Лаборатории</p>
          {labs.map(([to, label, hint]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `rounded-sm px-2 py-2 ${isActive ? 'nav-current' : 'text-foreground hover:bg-muted'}`}
            >
              {({ isActive }) => (
                <>
                  <span className="block font-sans text-sm">{label}</span>
                  <span className={`block text-[11px] ${isActive ? 'text-white/80' : 'text-muted-foreground'}`}>{hint}</span>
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
