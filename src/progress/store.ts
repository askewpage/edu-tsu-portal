export type TaskResult = {
  ok: boolean
  attempts: number
  at: number
}

export type Progress = {
  topics: string[]
  labs: string[]
  tasks: Record<string, TaskResult>
}

const KEY = 'atom-structure-progress-v1'

export const emptyProgress = (): Progress => ({ topics: [], labs: [], tasks: {} })

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as Progress
    return {
      topics: Array.isArray(parsed.topics) ? parsed.topics : [],
      labs: Array.isArray(parsed.labs) ? parsed.labs : [],
      tasks: parsed.tasks ?? {},
    }
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(progress: Progress) {
  localStorage.setItem(KEY, JSON.stringify(progress))
}

export function withTopic(progress: Progress, id: string): Progress {
  if (progress.topics.includes(id)) return progress
  return { ...progress, topics: [...progress.topics, id] }
}

export function withLab(progress: Progress, id: string): Progress {
  if (progress.labs.includes(id)) return progress
  return { ...progress, labs: [...progress.labs, id] }
}

export function withTask(progress: Progress, id: string, ok: boolean): Progress {
  const previous = progress.tasks[id]
  return {
    ...progress,
    tasks: {
      ...progress.tasks,
      [id]: { ok: previous?.ok || ok, attempts: (previous?.attempts ?? 0) + 1, at: Date.now() },
    },
  }
}
