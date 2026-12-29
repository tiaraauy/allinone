import type { AppData } from './types'
import { type ISODate, addDays, weekStart } from './dates'
import { occurrencesOn, completionAt } from './tasks'
import { planProgress } from './plans'
import { savedInPeriod, savingsTotal } from './money'

export const XP = { task: 20, milestone: 100, chest: 50, recap: 15, notePrompt: 10, moneyMission: 50 } as const

export const xpTotal = (data: AppData) => data.xp.reduce((s, e) => s + e.amount, 0)

export function levelInfo(xp: number): { level: number; into: number; need: number } {
  let level = 1
  let rest = xp
  while (rest >= 150 + 50 * level) {
    rest -= 150 + 50 * level
    level++
  }
  return { level, into: rest, need: 150 + 50 * level }
}

const dayState = (data: AppData, date: ISODate) => {
  const occ = occurrencesOn(data, date)
  const done = occ.filter(o => o.done).length
  return { total: occ.length, done }
}

export function isPerfectDay(data: AppData, date: ISODate): boolean {
  const s = dayState(data, date)
  return s.total > 0 && s.done === s.total
}

// How far back to look: never before the oldest task.
const earliest = (data: AppData): ISODate =>
  data.tasks.reduce((m, t) => (t.date < m ? t.date : m), '9999-12-31')

function countBack(data: AppData, today: ISODate, ok: (date: ISODate) => 'count' | 'skip' | 'break', startToday: boolean) {
  const stop = earliest(data)
  let n = 0
  let d = startToday ? today : addDays(today, -1)
  while (d >= stop) {
    const r = ok(d)
    if (r === 'break') break
    if (r === 'count') n++
    d = addDays(d, -1)
  }
  return n
}

export function streak(data: AppData, today: ISODate): number {
  const startToday = dayState(data, today).done > 0
  return countBack(data, today, d => {
    const s = dayState(data, d)
    if (s.total === 0) return 'skip'
    return s.done > 0 ? 'count' : 'break'
  }, startToday)
}

export function combo(data: AppData, today: ISODate): number {
  const startToday = isPerfectDay(data, today)
  return countBack(data, today, d => {
    const s = dayState(data, d)
    if (s.total === 0) return 'skip'
    return s.done === s.total ? 'count' : 'break'
  }, startToday)
}

const timeOf = (at: string) => at.slice(11, 16)

export function dailyMission(data: AppData, today: ISODate): { target: number; doneBeforeBy: number; complete: boolean; skipped: boolean } {
  const target = data.settings.missionTarget
  const by = data.settings.missionBy
  let doneBeforeBy = 0
  for (const o of occurrencesOn(data, today)) {
    const at = completionAt(data, o.task, today)
    if (at && at.slice(0, 10) === today && timeOf(at) < by) doneBeforeBy++
  }
  return { target, doneBeforeBy, complete: doneBeforeBy >= target, skipped: data.missionSkips.includes(today) }
}

export function savingsTitle(totalSaved: number): string {
  if (totalSaved < 100000) return 'Pemula'
  if (totalSaved < 500000) return 'Hemat Muda'
  if (totalSaved < 1500000) return 'Rubah Hemat'
  return 'Raja Celengan'
}

export const BADGES: Record<string, { name: string; desc: string; sprite: string; sticker: string }> = {
  'first-milestone': { name: 'Langkah Pertama', desc: 'Selesaikan tahapan pertama', sprite: 'star', sticker: 'star' },
  'streak-7': { name: 'Api 7 Hari', desc: 'Streak 7 hari', sprite: 'fire', sticker: 'fire' },
  'recap-7': { name: '7 Hari Rekap', desc: 'Rekap 7 hari tanpa bolong', sprite: 'cal', sticker: 'cal' },
  'rubah-hemat': { name: 'Rubah Hemat', desc: 'Hemat Rp 100rb dalam satu periode', sprite: 'foxCoin', sticker: 'coin' },
  'celengan-penuh': { name: 'Celengan Penuh', desc: 'Tabungan rencana mencapai target', sprite: 'pig', sticker: 'pig' },
  'plan-complete': { name: 'Rencana Tuntas', desc: 'Satu rencana 100%', sprite: 'trophy', sticker: 'trophy' }
}

function maxConsecutive(dates: ISODate[]): number {
  const s = [...new Set(dates)].sort()
  let best = 0
  let run = 0
  for (let i = 0; i < s.length; i++) {
    run = i > 0 && addDays(s[i - 1], 1) === s[i] ? run + 1 : 1
    best = Math.max(best, run)
  }
  return best
}

export function evaluateBadges(data: AppData, today: ISODate): string[] {
  const out: string[] = []
  if (data.plans.some(p => p.milestones.some(m => m.doneAt))) out.push('first-milestone')
  if (streak(data, today) >= 7) out.push('streak-7')
  if (maxConsecutive(data.periods.flatMap(p => p.recapDays)) >= 7) out.push('recap-7')
  if (data.periods.some(p => savedInPeriod(p) >= 100000)) out.push('rubah-hemat')
  const plansById = new Map(data.plans.map(p => [p.id, p]))
  if (
    data.pots.some(pot => {
      const plan = pot.kind === 'saving' && pot.planId ? plansById.get(pot.planId) : undefined
      return !!plan?.savingsTarget && savingsTotal(data, pot.id) >= plan.savingsTarget
    })
  )
    out.push('celengan-penuh')
  if (data.plans.some(p => p.milestones.length > 0 && planProgress(p) >= 1)) out.push('plan-complete')
  return out
}

export function xpThisWeek(data: AppData, today: ISODate): number {
  const from = weekStart(today)
  return data.xp.filter(e => e.at.slice(0, 10) >= from && e.at.slice(0, 10) <= addDays(from, 6)).reduce((s, e) => s + e.amount, 0)
}
