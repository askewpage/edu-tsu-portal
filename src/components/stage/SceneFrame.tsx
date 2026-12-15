import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowsInIcon as ArrowsIn } from '@phosphor-icons/react/ArrowsIn'
import { ArrowsOutIcon as ArrowsOut } from '@phosphor-icons/react/ArrowsOut'

export function SceneFrame({ children, controls }: { children: ReactNode; controls?: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const changed = () => setExpanded(document.fullscreenElement === panel.current)
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])

  async function toggle() {
    try {
      if (expanded) await document.exitFullscreen()
      else await panel.current?.requestFullscreen()
      setError('')
    } catch {
      setError('Браузер не разрешил полноэкранный режим.')
    }
  }

  return (
    <div ref={panel} className="scene-frame">
      <div className="scene-tools">
        {controls}
        {document.fullscreenEnabled && (
          <button type="button" className="scene-expand" onClick={toggle}
            title={expanded ? 'Свернуть модель' : 'Развернуть модель'} aria-label={expanded ? 'Свернуть модель' : 'Развернуть модель'}>
            {expanded ? <ArrowsIn size={19} /> : <ArrowsOut size={19} />}
          </button>
        )}
      </div>
      {error && <p role="status" className="px-3 text-sm text-white">{error}</p>}
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  )
}
