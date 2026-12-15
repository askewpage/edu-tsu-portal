import { AtomIcon as Atom } from '@phosphor-icons/react/Atom'
import { BooksIcon as Books } from '@phosphor-icons/react/Books'
import { ChartLineIcon as ChartLine } from '@phosphor-icons/react/ChartLine'
import { CirclesThreeIcon as CirclesThree } from '@phosphor-icons/react/CirclesThree'
import { FlaskIcon as Flask } from '@phosphor-icons/react/Flask'
import { HouseIcon as House } from '@phosphor-icons/react/House'
import { ListChecksIcon as ListChecks } from '@phosphor-icons/react/ListChecks'
import { PathIcon as Path } from '@phosphor-icons/react/Path'
import { PlanetIcon as Planet } from '@phosphor-icons/react/Planet'
import { TableIcon as Table } from '@phosphor-icons/react/Table'
import { WaveSineIcon as WaveSine } from '@phosphor-icons/react/WaveSine'
import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { labTrail } from './StudyFlow'
import { topics } from '../data/topics'
import { useProgress } from '../progress/ProgressContext'

const links = [
  ['/', 'Обсерватория', House],
  ['/route', 'Маршрут', Path],
  ['/practice', 'Задания', ListChecks],
  ['/sources', 'Источники', Books],
] as const


const labIcons = {
  '/lab/builder': Flask,
  '/lab/shells': Planet,
  '/lab/structure': CirclesThree,
  '/lab/orbitals': WaveSine,
  '/lab/transitions': ChartLine,
  '/lab/periodic': Table,
}

export function AppShell() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  useLayoutEffect(() => {
    mainRef.current?.scrollTo(0, 0)
    setMenuOpen(false)
  }, [pathname])
  const { progress } = useProgress()
  const solved = Object.values(progress.tasks).filter((task) => task.ok).length
  return (
    <div className="flex h-dvh min-h-0 flex-col bg-background lg:flex-row">
      <aside className="flex max-h-[75dvh] w-full shrink-0 overflow-auto bg-card lg:max-h-none flex-col border-b border-border lg:h-full lg:w-52 xl:w-60 lg:border-r lg:border-b-0">
        <div className="flex items-baseline justify-between gap-4 px-4 py-2 lg:block lg:border-b lg:border-border lg:py-4">
          <NavLink to="/" end className="inline-flex items-center gap-2 font-sans text-lg font-semibold text-primary">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-white"><Atom aria-hidden size={23} /></span>
            АТОМ
          </NavLink>
          <p className="text-xs text-muted-foreground lg:mt-2">
            открыто {progress.topics.length}/{topics.length} · решено {solved}
          </p>
          <button type="button" className="rounded border border-border px-3 py-1 text-sm lg:hidden" aria-controls="sections" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Закрыть' : 'Меню'}</button>
        </div>
        <nav id="sections" onClick={event => { if ((event.target as Element).closest('a')) setMenuOpen(false) }} aria-label="Разделы" className={`${menuOpen ? 'flex' : 'hidden'} lg:flex flex-wrap gap-1 px-3 pb-3 lg:min-h-0 lg:flex-1 lg:flex-col lg:flex-nowrap lg:overflow-y-auto lg:pb-6`}>
          <p className="w-full px-2 pt-3 text-xs tracking-[0.14em] text-muted-foreground uppercase lg:block">Курс</p>
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              aria-current={to === '/route' && pathname.startsWith('/topic/') ? 'location' : undefined}
              end={to === '/'}
              className={({ isActive }) => `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${isActive || (to === '/route' && pathname.startsWith('/topic/')) ? 'nav-current' : 'text-foreground hover:bg-muted'}`}
            >
              <Icon size={19} aria-hidden />{label}
            </NavLink>
          ))}
          <p className="w-full px-2 pt-3 text-xs tracking-[0.14em] text-muted-foreground uppercase lg:block">Лаборатории</p>
          {labTrail.map(({ to, label, hint }) => {
            const Icon = labIcons[to]
            return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `rounded-md px-3 py-2 ${isActive ? 'nav-current' : 'text-foreground hover:bg-muted'}`}
            >
              {({ isActive }) => (
                <span className="flex items-center gap-2.5">
                  <Icon size={19} className="shrink-0" aria-hidden /><span>
                  <span className="block font-sans text-sm">{label}</span>
                  <span className={`hidden text-xs lg:block ${isActive ? 'text-white/80' : 'text-muted-foreground'}`}>{hint}</span>
                  </span>
                </span>
              )}
            </NavLink>
          )})}
        </nav>
      </aside>
      <main ref={mainRef} className="min-h-0 min-w-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
