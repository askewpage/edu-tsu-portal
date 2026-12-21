import { CheckCircleIcon as CheckCircle } from '@phosphor-icons/react/CheckCircle'
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { elements, elementOf } from '../data/elements'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'primary' | 'accent' | 'ghost' | 'danger'
}

const tones = {
  primary: 'bg-primary text-on-primary hover:bg-primary/90',
  accent: 'bg-accent text-on-accent hover:bg-accent/90',
  ghost: 'border border-border bg-card text-foreground hover:bg-muted',
  danger: 'bg-destructive text-on-destructive hover:bg-destructive/90',
}

export function Button({ tone = 'ghost', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 rounded-md items-center justify-center gap-2 px-3 text-sm transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40 ${tones[tone]} ${className}`}
      {...props}
    />
  )
}

export function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  const [text, setText] = useState(String(value))
  const [message, setMessage] = useState('')
  const id = useId()

  useEffect(() => setText(String(value)), [value])

  function apply(parsed: number) {
    if (parsed < min || parsed > max) {
      const clamped = Math.min(max, Math.max(min, parsed))
      setMessage(`Допустимо от ${min} до ${max}. Значение приведено к границе.`)
      onChange(clamped)
      setText(String(clamped))
      return
    }
    setMessage('')
    onChange(parsed)
    setText(String(parsed))
  }

  function commit(nextText: string) {
    if (nextText.trim() === '' || !/^-?\d+$/.test(nextText.trim())) {
      setMessage('Нужно целое число.')
      setText(String(value))
      return
    }
    apply(Number(nextText))
  }

  function step(delta: number) {
    const base = /^-?\d+$/.test(text.trim()) ? Number(text.trim()) : value
    apply(base + delta)
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-muted-foreground">
        {label}
      </label>
      <div className="flex border border-border bg-card">
        <button
          type="button"
          className="h-11 w-11 shrink-0 border-r border-border text-lg hover:bg-muted"
          aria-label={`Уменьшить: ${label}`}
          onClick={() => step(-1)}
        >
          −
        </button>
        <input
          id={id}
          inputMode="numeric"
          className="h-11 min-w-0 w-full bg-transparent text-center text-base outline-none"
          value={text}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? `${id}-error` : undefined}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => commit(text)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit(text)
            }
          }}
        />
        <button
          type="button"
          className="h-11 w-11 shrink-0 border-l border-border text-lg hover:bg-muted"
          aria-label={`Увеличить: ${label}`}
          onClick={() => step(1)}
        >
          +
        </button>
      </div>
      {message ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-destructive" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  )
}

export function Readout({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-border py-2.5">
      <div>
        <div className="text-xs tracking-[0.12em] text-muted-foreground uppercase">{label}</div>
        {note ? <div className="text-xs text-muted-foreground">{note}</div> : null}
      </div>
      <div className="text-right font-mono text-sm text-foreground">{value}</div>
    </div>
  )
}

export function ElementSelect({
  z,
  onChange,
  label = 'Элемент',
}: {
  z: number
  onChange: (z: number) => void
  label?: string
}) {
  const id = useId()
  const listId = useId()
  const selected = elementOf(z)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return elements.slice(0, 12)
    return elements
      .filter((element) => {
        return (
          element.symbol.toLowerCase().startsWith(needle) ||
          element.name.toLowerCase().includes(needle) ||
          String(element.z) === needle
        )
      })
      .slice(0, 12)
  }, [query])

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        className="h-11 w-full rounded-md border border-border bg-card px-3 outline-none"
        placeholder={selected ? `${selected.z} ${selected.symbol} ${selected.name}` : 'Символ, название или Z'}
        value={query}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 120)
        }}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
          if (event.key === 'Enter' && matches[0]) {
            event.preventDefault()
            onChange(matches[0].z)
            setQuery('')
            setOpen(false)
          }
        }}
      />
      <p className="mt-1 text-xs text-muted-foreground">
        Сейчас: {selected ? `${selected.name} · Z = ${selected.z}` : 'элемент не выбран'}
      </p>
      {open ? (
        <ul id={listId} role="listbox" className="absolute z-20 mt-1 max-h-64 w-full overflow-auto border border-border bg-card">
          {matches.length === 0 ? <li className="px-3 py-2 text-sm text-muted-foreground">Ничего не найдено</li> : null}
          {matches.map((element) => (
            <li key={element.z} role="option" aria-selected={element.z === z}>
              <button
                type="button"
                className="flex w-full items-baseline justify-between px-3 py-2 text-left hover:bg-muted"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(element.z)
                  setQuery('')
                  setOpen(false)
                }}
              >
                <span>
                  {element.symbol} · {element.name}
                </span>
                <span className="text-muted-foreground">{element.z}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">{children}</p>
}

export function CompletionBadge() {
  return (
    <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-md border border-emerald-200 bg-emerald-100 px-3 py-1.5 text-sm font-semibold text-emerald-800">
      <CheckCircle size={23} weight="fill" aria-hidden /> Зачтено
    </span>
  )
}
