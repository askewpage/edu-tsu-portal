import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ProgressProvider } from './progress/ProgressContext'
import { BuilderLab } from './pages/BuilderLab'
import { Observatory } from './pages/Observatory'
import { PeriodicLab } from './pages/PeriodicLab'
import { PracticePage } from './pages/PracticePage'
import { RoutePage } from './pages/RoutePage'
import { ShellsLab } from './pages/ShellsLab'
import { StructureLab } from './pages/StructureLab'
import { SourcesPage } from './pages/SourcesPage'
import { TaskPage } from './pages/TaskPage'
import { TopicPage } from './pages/TopicPage'
import { TransitionsLab } from './pages/TransitionsLab'

const OrbitalsLab = lazy(() => import('./pages/OrbitalsLab').then((module) => ({ default: module.OrbitalsLab })))

const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

export function App() {
  return (
    <ProgressProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Observatory />} />
            <Route path="route" element={<RoutePage />} />
            <Route path="topic/:id" element={<TopicPage />} />
            <Route path="lab/builder" element={<BuilderLab />} />
            <Route path="lab/shells" element={<ShellsLab />} />
            <Route path="lab/structure" element={<StructureLab />} />
            <Route
              path="lab/orbitals"
              element={
                <Suspense fallback={<p className="px-8 py-8">Считаю облако орбитали…</p>}>
                  <OrbitalsLab />
                </Suspense>
              }
            />
            <Route path="lab/transitions" element={<TransitionsLab />} />
            <Route path="lab/periodic" element={<PeriodicLab />} />
            <Route path="practice" element={<PracticePage />} />
            <Route path="practice/:id" element={<TaskPage />} />
            <Route path="sources" element={<SourcesPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProgressProvider>
  )
}
