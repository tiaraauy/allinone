import { SPRITES, PALETTE, type SpriteName } from '../sprites'

export function Pixel({ name, scale, className }: { name: string; scale?: number; className?: string }) {
  const sp = SPRITES[name as SpriteName] ?? SPRITES.dot
  const s = scale ?? sp.scale
  const w = Math.max(...sp.grid.map(r => r.length))
  const h = sp.grid.length
  const rects: JSX.Element[] = []
  sp.grid.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const fill = PALETTE[ch]
      if (ch !== '.' && fill)
        rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} className={ch === 'E' ? 'px-eye' : undefined} />)
    })
  )
  return (
    <svg className={`pixel ${className ?? ''}`} width={w * s} height={h * s} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
      {rects}
    </svg>
  )
}
