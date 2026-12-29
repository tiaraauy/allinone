import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { AppData } from '../core/types'
import { apply, type Action } from '../core/actions'
import { toISODate, type ISODate } from '../core/dates'

interface Store { data: AppData; dispatch(a: Action): void; today: ISODate; now: Date }
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null)
  const [now, setNow] = useState(() => new Date())
  const latest = useRef<AppData | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let alive = true
    window.api.load().then(d => {
      if (alive) { latest.current = d; setData(d) }
    })
    window.api.onDataReplaced(d => { latest.current = d; setData(d) })
    const t = setInterval(() => setNow(new Date()), 30_000)
    const flush = () => {
      if (timer.current && latest.current) { clearTimeout(timer.current); timer.current = null; window.api.save(latest.current) }
    }
    window.addEventListener('beforeunload', flush)
    return () => { alive = false; clearInterval(t); window.removeEventListener('beforeunload', flush) }
  }, [])

  const dispatch = useCallback((a: Action) => {
    const cur = latest.current
    if (!cur) return
    const next = apply(cur, a, new Date())
    latest.current = next
    setData(next)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      timer.current = null
      if (latest.current) window.api.save(latest.current)
    }, 400)
  }, [])

  if (!data) return <div className="loading">Memuat...</div>
  return <Ctx.Provider value={{ data, dispatch, today: toISODate(now), now }}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}
