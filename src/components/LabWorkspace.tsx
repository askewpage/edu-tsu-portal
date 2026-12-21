import type { ReactNode } from 'react'
import { LabFlow } from './StudyFlow'
import { Kicker } from './ui'

type LabWorkspaceProps = {
  path: string
  name: string
  title: string
  introduction: string
  scene: ReactNode
  children: ReactNode
}

export function LabWorkspace({ path, name, title, introduction, scene, children }: LabWorkspaceProps) {
  return (
    <section className="lab-page">
      <div className="lab-workspace">
        <div className="lab-settings">
          <header className="lab-intro">
            <Kicker>{name}</Kicker>
            <h1 className="mt-1 font-sans text-3xl text-primary">{title}</h1>
            <p className="mt-2 text-muted-foreground">{introduction}</p>
          </header>
          <div className="lab-controls">{children}</div>
        </div>
        <div className="lab-scene">{scene}</div>
        <LabFlow labPath={path} />
      </div>
    </section>
  )
}
