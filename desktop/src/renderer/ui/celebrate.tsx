import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

interface Float { id: number; text: string; x: number; y: number }
interface Ctx { hop: number; celebrate(xp?: number, at?: { x: number; y: number }, kind?: 'hop' | 'confetti'): void; confetti: number }

const C = createContext<Ctx>({ hop: 0, confetti: 0, celebrate: () => {} })
let seq = 0

export function CelebrateProvider({ children }: { children: ReactNode }) {
  const [hop, setHop] = useState(0)
  const [confetti, setConfetti] = useState(0)
  const [floats, setFloats] = useState<Float[]>([])
  const celebrate = useCallback((xp?: number, at?: { x: number; y: number }, kind: 'hop' | 'confetti' = 'hop') => {
    setHop(h => h + 1)
    if (kind === 'confetti') setConfetti(c => c + 1)
    if (xp) {
      const f = { id: ++seq, text: `+${xp} XP`, x: at?.x ?? window.innerWidth / 2, y: at?.y ?? window.innerHeight / 2 }
      setFloats(fs => [...fs, f])
      setTimeout(() => setFloats(fs => fs.filter(x => x.id !== f.id)), 1000)
    }
  }, [])
  return (
    <C.Provider value={{ hop, confetti, celebrate }}>
      {children}
      <div className="xp-layer" aria-live="polite">
        {floats.map(f => (
          <span key={f.id} className="xp-float" style={{ left: f.x, top: f.y }}>{f.text}</span>
        ))}
      </div>
    </C.Provider>
  )
}

export const useCelebrate = () => useContext(C)
