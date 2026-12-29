import { useState } from 'react'
import { StoreProvider, useStore } from './store'
import { CelebrateProvider } from './ui/celebrate'
import { Pixel } from './ui/Pixel'
import { formatDayLong } from '../core/dates'
import Dashboard from './pages/Dashboard'
import Rencana from './pages/Rencana'
import Tugas from './pages/Tugas'
import Kalender from './pages/Kalender'
import Keuangan from './pages/Keuangan'
import Catatan from './pages/Catatan'
import Pengaturan from './pages/Pengaturan'

export type PageKey = 'dashboard' | 'rencana' | 'tugas' | 'kalender' | 'keuangan' | 'catatan' | 'pengaturan'

const NAV: { key: PageKey; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'rencana', label: 'Rencana' },
  { key: 'tugas', label: 'Tugas' },
  { key: 'kalender', label: 'Kalender' },
  { key: 'keuangan', label: 'Keuangan' },
  { key: 'catatan', label: 'Catatan' }
]

function Shell() {
  const [page, setPage] = useState<PageKey>('dashboard')
  const { today } = useStore()
  const go = (p: PageKey) => setPage(p)
  return (
    <div className="shell">
      <header className="topnav">
        <div className="logo"><Pixel name="star" />Hidup 2027</div>
        <nav className="nav" aria-label="Halaman">
          {NAV.map(n => (
            <button key={n.key} className={page === n.key ? 'on' : ''} aria-current={page === n.key ? 'page' : undefined} onClick={() => go(n.key)}>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="top-right">
          <span className="date">{formatDayLong(today)}</span>
          <button className={`icon-btn gear ${page === 'pengaturan' ? 'on' : ''}`} aria-label="Pengaturan" onClick={() => go('pengaturan')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
          </button>
        </div>
      </header>
      <main className="content">
        {page === 'dashboard' && <Dashboard go={go} />}
        {page === 'rencana' && <Rencana />}
        {page === 'tugas' && <Tugas />}
        {page === 'kalender' && <Kalender />}
        {page === 'keuangan' && <Keuangan />}
        {page === 'catatan' && <Catatan />}
        {page === 'pengaturan' && <Pengaturan />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <CelebrateProvider>
        <Shell />
      </CelebrateProvider>
    </StoreProvider>
  )
}
