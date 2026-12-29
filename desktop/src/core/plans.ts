import type { AppData, Plan, Milestone } from './types'
import { type ISODate, daysBetween } from './dates'

export function planProgress(p: Plan): number {
  if (p.milestones.length === 0) return Math.min(1, Math.max(0, (p.manualPercent ?? 0) / 100))
  return p.milestones.filter(m => m.doneAt).length / p.milestones.length
}

export function activePlans(data: AppData, year: number): Plan[] {
  return data.plans.filter(p => !p.archived && p.year === year)
}

export function yearProgress(data: AppData, year: number): { done: number; total: number; pct: number } {
  const plans = activePlans(data, year)
  const done = plans.reduce((s, p) => s + p.milestones.filter(m => m.doneAt).length, 0)
  const total = plans.reduce((s, p) => s + p.milestones.length, 0)
  const pct = plans.length === 0 ? 0 : plans.reduce((s, p) => s + planProgress(p), 0) / plans.length
  return { done, total, pct }
}

export const sortedMilestones = (p: Plan): Milestone[] => [...p.milestones].sort((a, b) => a.order - b.order)

export function nextMilestone(p: Plan): Milestone | null {
  return sortedMilestones(p).find(m => !m.doneAt) ?? null
}

export function isOverdue(m: Milestone, today: ISODate): boolean {
  return !m.doneAt && !!m.due && m.due < today
}

export interface Deadline {
  date: ISODate
  title: string
  planId: string | null
  kind: 'milestone' | 'event' | 'allowance'
  daysLeft: number
}

export function upcomingDeadlines(data: AppData, today: ISODate, n: number): Deadline[] {
  const out: Deadline[] = []
  for (const p of data.plans) {
    if (p.archived) continue
    for (const m of p.milestones)
      if (!m.doneAt && m.due && m.due >= today)
        out.push({ date: m.due, title: m.title, planId: p.id, kind: 'milestone', daysLeft: daysBetween(today, m.due) })
  }
  for (const e of data.events)
    if (e.date >= today) out.push({ date: e.date, title: e.title, planId: e.planId, kind: 'event', daysLeft: daysBetween(today, e.date) })
  const cur = [...data.periods].reverse().find(p => !p.closed)
  if (cur && cur.expectedNext >= today)
    out.push({ date: cur.expectedNext, title: 'Uang bulanan masuk', planId: null, kind: 'allowance', daysLeft: daysBetween(today, cur.expectedNext) })
  return out.sort((a, b) => a.date.localeCompare(b.date)).slice(0, n)
}
