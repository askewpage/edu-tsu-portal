import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { emptyProgress, loadProgress, saveProgress, withLab, withTask, withTopic, type Progress } from './store'

type ProgressApi = {
  progress: Progress
  openTopic: (id: string) => void
  openLab: (id: string) => void
  recordTask: (id: string, ok: boolean) => void
  reset: () => void
}

const Context = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(loadProgress)

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const openTopic = useCallback((id: string) => setProgress((current) => withTopic(current, id)), [])
  const openLab = useCallback((id: string) => setProgress((current) => withLab(current, id)), [])
  const recordTask = useCallback((id: string, ok: boolean) => setProgress((current) => withTask(current, id, ok)), [])
  const reset = useCallback(() => setProgress(emptyProgress()), [])

  return <Context.Provider value={{ progress, openTopic, openLab, recordTask, reset }}>{children}</Context.Provider>
}

export function useProgress(): ProgressApi {
  const value = useContext(Context)
  if (!value) throw new Error('Прогресс доступен только внутри ProgressProvider')
  return value
}
