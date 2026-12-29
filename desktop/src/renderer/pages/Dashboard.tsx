import type { PageKey } from '../App'
import { Fox } from '../ui/Fox'

export default function Dashboard(_: { go(p: PageKey): void }) {
  return (
    <section>
      <div className="pagehead"><div><h1>Dashboard</h1></div></div>
      <Fox line="Halo!" />
    </section>
  )
}
