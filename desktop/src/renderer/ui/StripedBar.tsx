export function StripedBar({ value, color, label }: { value: number; color: string; label: string }) {
  const v = Math.min(1, Math.max(0, value))
  return (
    <div className="sbar" role="meter" aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="sbar-fill" style={{ width: `${Math.max(v * 100, 0)}%`, background: color }}>
        <span>{label}</span>
      </div>
      {v < 0.25 && <span className="sbar-outside">{label}</span>}
    </div>
  )
}
