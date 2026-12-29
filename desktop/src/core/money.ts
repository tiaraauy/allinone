import type { AppData, Period, Pot } from './types'
import { type ISODate, daysBetween, weekStart, addDays } from './dates'

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const values = (r: Record<string, number>) => Object.values(r).map(Number).filter(n => Number.isFinite(n))

export function parseRupiah(input: string): number | null {
  let s = input.toLowerCase().replace(/rp\.?/g, '').replace(/\s+/g, '')
  if (s === '' || s.startsWith('-')) return null
  let mult = 1
  const suf = s.match(/(rb|ribu|k|jt|juta)$/)
  if (suf) {
    mult = suf[1] === 'jt' || suf[1] === 'juta' ? 1_000_000 : 1000
    s = s.slice(0, -suf[1].length)
    s = s.replace(',', '.')
    if (!/^\d+(\.\d+)?$/.test(s)) return null
  } else {
    s = s.replace(/[.,]/g, '')
    if (!/^\d+$/.test(s)) return null
  }
  const n = Math.round(parseFloat(s) * mult)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function formatRupiah(n: number): string {
  const r = Math.round(n)
  const s = Math.abs(r).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${r < 0 ? '-' : ''}Rp ${s}`
}

export function formatShort(n: number): string {
  const a = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (a >= 1_000_000) return `${sign}Rp ${(Math.round(a / 100_000) / 10).toString().replace('.', ',')}jt`
  if (a >= 1000) return `${sign}Rp ${Math.round(a / 1000)}rb`
  return `${sign}Rp ${a}`
}

export function currentPeriod(data: AppData): Period | null {
  for (let i = data.periods.length - 1; i >= 0; i--) if (!data.periods[i].closed) return data.periods[i]
  return null
}

export const periodMoney = (p: Period) => p.amount + p.carriedIn
export const setAsideTotal = (p: Period) => sum(values(p.setAside))
const untracked = (p: Period) => sum(p.checks.map(c => Math.max(0, c.diff)))
export const spentTotal = (p: Period) => sum(p.spends.map(s => s.amount)) + untracked(p)
export const remaining = (p: Period) => periodMoney(p) - setAsideTotal(p) - spentTotal(p)

export function safeToday(p: Period, today: ISODate): number {
  const rem = remaining(p)
  if (today >= p.expectedNext) return Math.max(0, rem)
  const daysLeft = Math.max(1, daysBetween(today, p.expectedNext))
  return Math.max(0, Math.floor(rem / daysLeft))
}

export const spentOn = (p: Period, date: ISODate) => sum(p.spends.filter(s => s.date === date).map(s => s.amount))
export const potSpent = (p: Period, potId: string) => sum(p.spends.filter(s => s.potId === potId).map(s => s.amount))
export const potRemaining = (p: Period, potId: string) => (p.budgets[potId] ?? 0) - potSpent(p, potId)

export function weekSpends(p: Period, anyDate: ISODate): { date: ISODate; total: number }[] {
  const start = weekStart(anyDate)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i)
    return { date, total: spentOn(p, date) }
  })
}

export const leftover = (p: Period) => Math.max(0, remaining(p))
export const savedInPeriod = (p: Period) => setAsideTotal(p) + sum(values(p.leftoverSaved))

export function bestSaving(data: AppData): { amount: number; periodStart: ISODate } | null {
  let best: { amount: number; periodStart: ISODate } | null = null
  for (const p of data.periods) {
    const a = savedInPeriod(p)
    if (a > 0 && (!best || a > best.amount)) best = { amount: a, periodStart: p.start }
  }
  return best
}

export function savingsTotal(data: AppData, potId: string): number {
  const inflow = sum(data.periods.map(p => (p.setAside[potId] ?? 0) + (p.leftoverSaved[potId] ?? 0)))
  const out = sum(data.withdrawals.filter(w => w.potId === potId).map(w => w.amount))
  return inflow - out
}

export const totalSaved = (data: AppData) => sum(data.periods.map(savedInPeriod))

const SPLIT: Record<string, number> = { makan: 0.45, transport: 0.1, kebutuhan: 0.125, jajan: 0.125 }

export function suggestSplit(amount: number, pots: Pot[]): Record<string, number> {
  const out: Record<string, number> = {}
  let used = 0
  for (const p of pots.filter(p => p.kind === 'spend')) {
    const v = Math.round((amount * (SPLIT[p.name.toLowerCase()] ?? 0)) / 1000) * 1000
    out[p.id] = v
    used += v
  }
  const saving = pots.find(p => p.kind === 'saving')
  if (saving) out[saving.id] = Math.max(0, amount - used)
  return out
}
