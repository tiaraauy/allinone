import { useEffect, useRef, useState } from 'react'
import { Pixel } from './Pixel'
import { useCelebrate } from './celebrate'
import { SPRITES } from '../sprites'

export function Fox({ mood = 'idle', line, scale, bubbleClass }: { mood?: 'idle' | 'cool' | 'sleep'; line?: string; scale?: number; bubbleClass?: string }) {
  const { hop, confetti } = useCelebrate()
  const [hopping, setHopping] = useState(false)
  const [party, setParty] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setHopping(false)
    const r = requestAnimationFrame(() => setHopping(true))
    const t = setTimeout(() => setHopping(false), 950)
    return () => { cancelAnimationFrame(r); clearTimeout(t) }
  }, [hop])
  useEffect(() => {
    if (confetti === 0) return
    setParty(true)
    const t = setTimeout(() => setParty(false), 1400)
    return () => clearTimeout(t)
  }, [confetti])
  const name = mood === 'cool' ? 'foxCool' : mood === 'sleep' ? 'foxSleep' : 'fox'
  return (
    <span className="fox-wrap">
      <span className={`fox ${hopping ? 'fox-hop' : 'fox-idle'}`} style={{ width: 14 * (scale ?? SPRITES.fox.scale) }}>
        <Pixel name={name} scale={scale} />
        {party && (
          <span className="confetti" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}
          </span>
        )}
      </span>
      {line && <span className={`bubble ${bubbleClass ?? ''}`}>{line}</span>}
    </span>
  )
}
