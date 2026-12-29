import type { ReactNode } from 'react'

export function Chips<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode }[]; onChange(v: T): void; label: string }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(o => (
        <button key={o.value} className={`chip ${o.value === value ? 'on' : ''}`} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
