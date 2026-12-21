import { XIcon as X } from '@phosphor-icons/react/X'
import { createContext, Fragment, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { glossaryParts, type GlossaryEntry } from '../data/glossary'

type SelectedTerm = { entry: GlossaryEntry; id: string }

type GlossaryContextValue = {
  active: SelectedTerm | null
  panelId: string
  show: (term: SelectedTerm, trigger: HTMLButtonElement) => void
  close: (restoreFocus?: boolean) => void
}

const GlossaryContext = createContext<GlossaryContextValue | null>(null)

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<SelectedTerm | null>(null)
  const panelId = useId()
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  function show(term: SelectedTerm, trigger: HTMLButtonElement) {
    triggerRef.current = trigger
    setActive(term)
  }

  function close(restoreFocus = false) {
    setActive(null)
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (!active) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActive(null)
        if (document.getElementById(panelId)?.contains(document.activeElement)) {
          triggerRef.current?.focus({ preventScroll: true })
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [active, panelId])

  return <GlossaryContext.Provider value={{ active, panelId, show, close }}>{children}</GlossaryContext.Provider>
}

export function GlossaryText({ text }: { text: string }) {
  const context = useContext(GlossaryContext)
  const textId = useId()
  if (!context) return <>{text}</>

  return <>{glossaryParts(text).map(({ text: part, entry }, index) => entry ? (
    <button
      key={index}
      type="button"
      className="glossary-term"
      aria-controls={context.panelId}
      aria-expanded={context.active?.id === `${textId}-${index}`}
      onClick={event => context.show({ entry, id: `${textId}-${index}` }, event.currentTarget)}
    >{part}</button>
  ) : <Fragment key={index}>{part}</Fragment>)}</>
}

export function GlossaryCard() {
  const context = useContext(GlossaryContext)
  if (!context) return null
  const { active, panelId, close } = context

  return (
    <aside id={panelId} className="lecture-glossary" data-open={Boolean(active)} aria-label="Справка по термину">
      {active ? (
        <div className="glossary-card">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1" role="status" aria-live="polite">
              <h2 className="font-sans text-xl font-semibold text-primary">{active.entry.title}</h2>
              <p className="mt-1 text-[1rem] leading-relaxed">{active.entry.description}</p>
            </div>
            <button type="button" className="glossary-close shrink-0" aria-label="Закрыть справку" onClick={() => close(true)}><X size={20} aria-hidden /></button>
          </div>
        </div>
      ) : null}
    </aside>
  )
}
