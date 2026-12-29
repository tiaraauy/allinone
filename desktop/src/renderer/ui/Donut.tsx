import type { ReactNode } from 'react'

export function Donut({ value, size, color, track = '#f0edf8', label, stroke = 14 }: { value: number; size: number; color: string; track?: string; label?: ReactNode; stroke?: number }) {
  const r = 40
  const c = 2 * Math.PI * r
  const v = Math.min(1, Math.max(0, value))
  return (
    <span className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * v} ${c}`} style={{ opacity: v === 0 ? 0 : 1 }} />
      </svg>
      <span className="donut-label" style={{ fontSize: size / 4.6 }}>{label ?? `${Math.round(v * 100)}%`}</span>
    </span>
  )
}
