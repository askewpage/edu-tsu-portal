import { AtomIcon as Atom } from '@phosphor-icons/react/Atom'
import { BooksIcon as Books } from '@phosphor-icons/react/Books'
import { ChartLineIcon as ChartLine } from '@phosphor-icons/react/ChartLine'
import { CirclesThreeIcon as CirclesThree } from '@phosphor-icons/react/CirclesThree'
import { FlaskIcon as Flask } from '@phosphor-icons/react/Flask'
import { HouseIcon as House } from '@phosphor-icons/react/House'
import { ListChecksIcon as ListChecks } from '@phosphor-icons/react/ListChecks'
import { PathIcon as Path } from '@phosphor-icons/react/Path'
import { PlanetIcon as Planet } from '@phosphor-icons/react/Planet'
import { SidebarSimpleIcon as SidebarSimple } from '@phosphor-icons/react/SidebarSimple'
import { TableIcon as Table } from '@phosphor-icons/react/Table'
import { WaveSineIcon as WaveSine } from '@phosphor-icons/react/WaveSine'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { labTrail } from './StudyFlow'
import { topics } from '../data/topics'
import { tasks } from '../data/tasks'
import { useProgress } from '../progress/ProgressContext'
import { useReducedMotion } from './useReducedMotion'

const links = [
  ['/', 'Обсерватория', House],
  ['/route', 'Маршрут', Path],
  ['/practice', 'Задания', ListChecks],
] as const

const labIcons = {
  '/lab/builder': Flask,
  '/lab/shells': Planet,
  '/lab/structure': CirclesThree,
  '/lab/orbitals': WaveSine,
  '/lab/transitions': ChartLine,
  '/lab/periodic': Table,
}

const SIDEBAR_KEY = 'atom-sidebar-collapsed'

function loadCollapsed() {
  try { return localStorage.getItem(SIDEBAR_KEY) === 'true' }
  catch { return false }
}

export function AppShell() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(loadCollapsed)
  const reducedMotion = useReducedMotion()
  useLayoutEffect(() => {
    mainRef.current?.scrollTo(0, 0)
    setMenuOpen(false)
  }, [pathname])
  useEffect(() => {
    try { localStorage.setItem(SIDEBAR_KEY, String(collapsed)) }
    catch { /* The preference remains available for the current session. */ }
  }, [collapsed])
  const { progress } = useProgress()
  const solved = tasks.filter(task => progress.tasks[task.id]?.ok).length

  function animateIcon(event: MouseEvent<HTMLElement>) {
    if (reducedMotion || !(event.target instanceof Element)) return
    const icon = event.target.closest('a, button')?.querySelector('svg')
    if (!icon) return
    icon.getAnimations().forEach(animation => animation.cancel())
    icon.animate([
      { transform: 'scale(1) rotate(0deg)' },
      { transform: 'scale(.82) rotate(-8deg)', offset: 0.25 },
      { transform: 'scale(1.16) rotate(7deg)', offset: 0.65 },
      { transform: 'scale(1) rotate(0deg)' },
    ], { duration: 380, easing: 'ease-out' })
  }

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-background lg:flex-row">
      <aside className="app-sidebar" data-collapsed={collapsed} onClick={animateIcon}>
        <div className="sidebar-header">
          <div className="sidebar-heading">
            <NavLink to="/" end aria-label="АТОМ, главная" title="АТОМ, главная" className="sidebar-brand">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-white"><Atom aria-hidden size={23} /></span>
              <span className="sidebar-label">АТОМ</span>
            </NavLink>
            <button type="button" className="sidebar-toggle" aria-controls="sections" aria-expanded={!collapsed}
              aria-label={collapsed ? 'Развернуть сайдбар' : 'Свернуть сайдбар'} title={collapsed ? 'Развернуть сайдбар' : 'Свернуть сайдбар'}
              onClick={() => setCollapsed(value => !value)}><SidebarSimple size={22} aria-hidden /></button>
          </div>
          <p className="sidebar-progress">открыто {progress.topics.length}/{topics.length} · решено {solved}/{tasks.length}</p>
          <button type="button" className="sidebar-mobile-toggle rounded border border-border px-3 py-1 text-sm" aria-controls="sections" aria-expanded={menuOpen}
            onClick={() => setMenuOpen(value => !value)}>{menuOpen ? 'Закрыть' : 'Меню'}</button>
        </div>
        <nav id="sections" data-mobile-open={menuOpen} onClick={event => { if ((event.target as Element).closest('a')) setMenuOpen(false) }}
          aria-label="Разделы" className="sidebar-navigation">
          <div className="sidebar-links">
            <p className="sidebar-group-label">Курс</p>
            {links.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} end={to === '/'} title={label} aria-label={label}
                aria-current={to === '/route' && pathname.startsWith('/topic/') ? 'location' : undefined}
                className={({ isActive }) => `sidebar-link ${isActive || (to === '/route' && pathname.startsWith('/topic/')) ? 'nav-current' : ''}`}>
                <Icon size={20} className="shrink-0" aria-hidden /><span className="sidebar-label">{label}</span>
              </NavLink>
            ))}
            <p className="sidebar-group-label">Лаборатории</p>
            {labTrail.map(({ to, label, hint }) => {
              const Icon = labIcons[to]
              return <NavLink key={to} to={to} aria-label={label} title={label}
                className={({ isActive }) => `sidebar-link ${isActive ? 'nav-current' : ''}`}>
                <Icon size={20} className="shrink-0" aria-hidden />
                <span className="sidebar-label min-w-0">
                  <span className="block font-sans text-sm leading-tight">{label}</span>
                  <span className="sidebar-hint">{hint}</span>
                </span>
              </NavLink>
            })}
          </div>
          <div className="sidebar-footer">
            <NavLink to="/sources" title="Источники" aria-label="Источники" className={({ isActive }) => `sidebar-link ${isActive ? 'nav-current' : ''}`}>
              <Books size={20} className="shrink-0" aria-hidden /><span className="sidebar-label">Источники</span>
            </NavLink>
          </div>
        </nav>
      </aside>
      <main ref={mainRef} className="min-h-0 min-w-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
