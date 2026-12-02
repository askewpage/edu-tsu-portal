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
  ['/lab/orbitals', 'Орбитали', 'плотность |ψ|²'],
  ['/lab/transitions', 'Переходы', 'фотон и спектр'],
  ['/lab/periodic', 'Таблица', 'радиус, I, χ'],
] as const

export function AppShell() {
  const { progress } = useProgress()
  const solved = Object.values(progress.tasks).filter((task) => task.ok).length
  return (
    <div className="flex h-screen min-w-[1180px] flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-8 border-b border-border px-6">
        <NavLink to="/" end className="font-sans text-lg text-primary">
          АТОМ
        </NavLink>
        <nav aria-label="Разделы" className="flex gap-6 text-sm">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => (isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="ml-auto text-xs text-muted-foreground">
          темы {progress.topics.length}/{topics.length} · решено {solved}
        </p>
      </header>
      <main className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </main>
      <nav aria-label="Приборы" className="grid h-16 shrink-0 grid-cols-5 border-t border-border">
        {labs.map(([to, label, hint]) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col justify-center border-r border-border px-4 last:border-r-0 ${isActive ? 'bg-primary text-on-primary' : 'hover:bg-muted'}`
            }
          >
            {({ isActive }) => (
              <>
                <span className="font-sans text-sm">{label}</span>
                <span className={`text-[11px] ${isActive ? 'text-on-primary/80' : 'text-muted-foreground'}`}>{hint}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
