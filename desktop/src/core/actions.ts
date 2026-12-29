import type { AppData, Task, Plan, Milestone, CalEvent, Note, Pot, Spend, Withdrawal, Settings, Period, TaskOverride } from './types'
import { type ISODate, toISODate, addDays, addMonthsSameDay } from './dates'
import { newId } from './ids'
import { XP, dailyMission, evaluateBadges } from './game'
import { currentPeriod, leftover, safeToday, spentOn, remaining, suggestSplit } from './money'

type Scope = 'all' | 'thisDay' | 'future'
export type TaskPatch = Partial<Pick<Task, 'title' | 'planId' | 'milestoneId' | 'date' | 'time' | 'note' | 'repeat' | 'until'>>

export type Action =
  | { type: 'task/add'; task: Task }
  | { type: 'task/update'; id: string; patch: TaskPatch; scope: Scope; date?: ISODate }
  | { type: 'task/delete'; id: string; scope: Scope; date?: ISODate }
  | { type: 'task/toggle'; id: string; date: ISODate }
  | { type: 'task/moveToToday'; id: string; today: ISODate }
  | { type: 'task/dismiss'; id: string }
  | { type: 'mission/claim'; date: ISODate }
  | { type: 'mission/skip'; date: ISODate }
  | { type: 'plan/add'; plan: Plan }
  | { type: 'plan/update'; id: string; patch: Partial<Plan> }
  | { type: 'plan/delete'; id: string }
  | { type: 'plan/archive'; id: string }
  | { type: 'milestone/add'; planId: string; milestone: Milestone }
  | { type: 'milestone/update'; planId: string; id: string; patch: Partial<Milestone> }
  | { type: 'milestone/delete'; planId: string; id: string }
  | { type: 'milestone/reorder'; planId: string; ids: string[] }
  | { type: 'milestone/toggle'; planId: string; id: string }
  | { type: 'event/add'; event: CalEvent }
  | { type: 'event/update'; id: string; patch: Partial<CalEvent> }
  | { type: 'event/delete'; id: string }
  | { type: 'note/add'; note: Note }
  | { type: 'note/update'; id: string; patch: Partial<Note> }
  | { type: 'note/delete'; id: string }
  | { type: 'note/pin'; id: string }
  | { type: 'period/start'; amount: number; date: ISODate; leftoverToSavings: Record<string, number> }
  | { type: 'period/setBudgets'; budgets: Record<string, number>; setAside: Record<string, number> }
  | { type: 'spend/add'; spend: Spend }
  | { type: 'spend/delete'; id: string }
  | { type: 'recap/save'; date: ISODate; spends: Spend[] }
  | { type: 'recap/none'; date: ISODate }
  | { type: 'balance/check'; date: ISODate; actual: number }
  | { type: 'pot/add'; pot: Pot }
  | { type: 'pot/update'; id: string; patch: Partial<Pot> }
  | { type: 'pot/delete'; id: string }
  | { type: 'withdraw/add'; withdrawal: Withdrawal }
  | { type: 'withdraw/delete'; id: string }
  | { type: 'moneyMission/claim'; weekStart: ISODate }
  | { type: 'settings/update'; patch: Partial<Settings> }
  | { type: 'year/start'; year: number }
  | { type: 'reminders/sent'; keys: string[] }
  | { type: 'data/replace'; data: AppData }

const stamp = (now: Date) => `${toISODate(now)}T${now.toTimeString().slice(0, 8)}`

function grant(d: AppData, key: string, amount: number, reason: string, now: Date) {
  if (!d.xp.some(e => e.key === key)) d.xp.push({ key, amount, at: stamp(now), reason })
}
function revoke(d: AppData, key: string) {
  d.xp = d.xp.filter(e => e.key !== key)
}

const findTask = (d: AppData, id: string) => d.tasks.find(t => t.id === id)
const findPlan = (d: AppData, id: string) => d.plans.find(p => p.id === id)

function toggleTask(d: AppData, id: string, date: ISODate, now: Date) {
  const t = findTask(d, id)
  if (!t) return
  const key = `task:${id}:${date}`
  if (!t.repeat) {
    if (t.doneAt) {
      t.doneAt = null
      revoke(d, key)
    } else {
      t.doneAt = stamp(now)
      grant(d, key, XP.task, t.title, now)
    }
    return
  }
  const i = d.completions.findIndex(c => c.taskId === id && c.date === date)
  if (i >= 0) {
    d.completions.splice(i, 1)
    revoke(d, key)
  } else {
    d.completions.push({ taskId: id, date, at: stamp(now) })
    grant(d, key, XP.task, t.title, now)
  }
}

function updateTask(d: AppData, id: string, patch: TaskPatch, scope: Scope, date: ISODate | undefined) {
  const t = findTask(d, id)
  if (!t) return
  if (!t.repeat || scope === 'all' || !date) {
    Object.assign(t, patch)
    return
  }
  if (scope === 'thisDay') {
    const o: TaskOverride = { ...(t.overrides[date] ?? {}) }
    if (patch.title !== undefined) o.title = patch.title
    if (patch.time !== undefined) o.time = patch.time
    if (patch.note !== undefined) o.note = patch.note
    t.overrides = { ...t.overrides, [date]: o }
    return
  }
  // future: split the series at `date`
  const copy: Task = {
    ...t,
    ...patch,
    id: newId(),
    date: patch.date ?? date,
    skipDates: t.skipDates.filter(s => s >= date),
    overrides: Object.fromEntries(Object.entries(t.overrides).filter(([k]) => k >= date))
  }
  t.until = addDays(date, -1)
  t.skipDates = t.skipDates.filter(s => s < date)
  t.overrides = Object.fromEntries(Object.entries(t.overrides).filter(([k]) => k < date))
  for (const c of d.completions) if (c.taskId === id && c.date >= date) c.taskId = copy.id
  for (const e of d.xp) {
    const m = e.key.match(/^task:(.+):(\d{4}-\d{2}-\d{2})$/)
    if (m && m[1] === id && m[2] >= date) e.key = `task:${copy.id}:${m[2]}`
  }
  d.tasks.push(copy)
}

function deleteTask(d: AppData, id: string, scope: Scope, date: ISODate | undefined) {
  const t = findTask(d, id)
  if (!t) return
  if (t.repeat && date && scope === 'thisDay') {
    t.skipDates = [...t.skipDates, date]
    d.completions = d.completions.filter(c => !(c.taskId === id && c.date === date))
    revoke(d, `task:${id}:${date}`)
    return
  }
  if (t.repeat && date && scope === 'future') {
    t.until = addDays(date, -1)
    d.completions = d.completions.filter(c => !(c.taskId === id && c.date >= date))
    d.xp = d.xp.filter(e => !(e.key.startsWith(`task:${id}:`) && e.key.slice(-10) >= date))
    return
  }
  d.tasks = d.tasks.filter(x => x.id !== id)
  d.completions = d.completions.filter(c => c.taskId !== id)
  d.xp = d.xp.filter(e => !e.key.startsWith(`task:${id}:`))
}

function startPeriod(d: AppData, amount: number, date: ISODate, alloc: Record<string, number>) {
  const prev = currentPeriod(d)
  let carriedIn = 0
  let budgets: Record<string, number> = {}
  let setAside: Record<string, number> = {}
  if (prev) {
    const left = leftover(prev)
    let toSave = 0
    const saved: Record<string, number> = {}
    for (const [potId, v] of Object.entries(alloc)) {
      const take = Math.max(0, Math.min(v, left - toSave))
      if (take > 0) {
        saved[potId] = take
        toSave += take
      }
    }
    prev.leftoverSaved = saved
    prev.closed = true
    carriedIn = left - toSave
    budgets = { ...prev.budgets }
    setAside = { ...prev.setAside }
  } else {
    const split = suggestSplit(amount, d.pots)
    for (const p of d.pots) {
      if (split[p.id] === undefined) continue
      if (p.kind === 'spend') budgets[p.id] = split[p.id]
      else setAside[p.id] = split[p.id]
    }
  }
  const np: Period = {
    id: newId(),
    start: date,
    expectedNext: addMonthsSameDay(date, 1),
    amount,
    carriedIn,
    budgets,
    setAside,
    spends: [],
    recapDays: [],
    checks: [],
    leftoverSaved: {},
    closed: false
  }
  d.periods.push(np)
}

function recap(d: AppData, date: ISODate, spends: Spend[], now: Date) {
  const p = currentPeriod(d)
  if (!p) return
  const safe = safeToday(p, date)
  p.spends.push(...spends)
  if (!p.recapDays.includes(date)) p.recapDays.push(date)
  if (spentOn(p, date) <= safe) grant(d, `recap:${date}`, XP.recap, 'Rekap di bawah jatah', now)
}

function startYear(d: AppData, year: number) {
  const prevYear = year - 1
  const copies: Plan[] = []
  for (const p of d.plans) {
    if (p.year !== prevYear || p.archived) continue
    const open = p.milestones.filter(m => !m.doneAt)
    if (p.milestones.length > 0 && open.length > 0)
      copies.push({ ...p, id: newId(), year, archived: false, milestones: open.map((m, i) => ({ ...m, id: newId(), order: i })) })
    p.archived = true
  }
  d.plans.push(...copies)
}

function reduce(d: AppData, a: Action, now: Date): AppData {
  const today = toISODate(now)
  switch (a.type) {
    case 'task/add': d.tasks.push(a.task); break
    case 'task/update': updateTask(d, a.id, a.patch, a.scope, a.date); break
    case 'task/delete': deleteTask(d, a.id, a.scope, a.date); break
    case 'task/toggle': toggleTask(d, a.id, a.date, now); break
    case 'task/moveToToday': { const t = findTask(d, a.id); if (t) t.date = a.today; break }
    case 'task/dismiss': { const t = findTask(d, a.id); if (t) t.dismissed = true; break }
    case 'mission/claim':
      if (dailyMission(d, a.date).complete) grant(d, `chest:${a.date}`, XP.chest, 'Misi harian', now)
      break
    case 'mission/skip': if (!d.missionSkips.includes(a.date)) d.missionSkips.push(a.date); break
    case 'plan/add': d.plans.push(a.plan); break
    case 'plan/update': { const p = findPlan(d, a.id); if (p) Object.assign(p, a.patch); break }
    case 'plan/delete':
      d.plans = d.plans.filter(p => p.id !== a.id)
      for (const t of d.tasks) if (t.planId === a.id) { t.planId = null; t.milestoneId = null }
      for (const pot of d.pots) if (pot.planId === a.id) pot.planId = null
      break
    case 'plan/archive': { const p = findPlan(d, a.id); if (p) p.archived = true; break }
    case 'milestone/add': findPlan(d, a.planId)?.milestones.push(a.milestone); break
    case 'milestone/update': {
      const m = findPlan(d, a.planId)?.milestones.find(x => x.id === a.id)
      if (m) Object.assign(m, a.patch)
      break
    }
    case 'milestone/delete': {
      const p = findPlan(d, a.planId)
      if (p) p.milestones = p.milestones.filter(m => m.id !== a.id)
      for (const t of d.tasks) if (t.milestoneId === a.id) t.milestoneId = null
      revoke(d, `ms:${a.id}`)
      break
    }
    case 'milestone/reorder': {
      const p = findPlan(d, a.planId)
      if (p) a.ids.forEach((id, i) => { const m = p.milestones.find(x => x.id === id); if (m) m.order = i })
      break
    }
    case 'milestone/toggle': {
      const m = findPlan(d, a.planId)?.milestones.find(x => x.id === a.id)
      if (!m) break
      if (m.doneAt) { m.doneAt = null; revoke(d, `ms:${m.id}`) }
      else { m.doneAt = stamp(now); grant(d, `ms:${m.id}`, XP.milestone, m.title, now) }
      break
    }
    case 'event/add': d.events.push(a.event); break
    case 'event/update': { const e = d.events.find(x => x.id === a.id); if (e) Object.assign(e, a.patch); break }
    case 'event/delete': d.events = d.events.filter(e => e.id !== a.id); break
    case 'note/add':
      d.notes.push(a.note)
      if (a.note.promptAnswer) grant(d, `note:${a.note.date}`, XP.notePrompt, 'Jawab pertanyaan rubah', now)
      break
    case 'note/update': { const n = d.notes.find(x => x.id === a.id); if (n) Object.assign(n, a.patch); break }
    case 'note/delete': d.notes = d.notes.filter(n => n.id !== a.id); break
    case 'note/pin': { const n = d.notes.find(x => x.id === a.id); if (n) n.pinned = !n.pinned; break }
    case 'period/start': startPeriod(d, a.amount, a.date, a.leftoverToSavings); break
    case 'period/setBudgets': {
      const p = currentPeriod(d)
      if (p) { p.budgets = { ...a.budgets }; p.setAside = { ...a.setAside } }
      break
    }
    case 'spend/add': currentPeriod(d)?.spends.push(a.spend); break
    case 'spend/delete': for (const p of d.periods) p.spends = p.spends.filter(s => s.id !== a.id); break
    case 'recap/save': recap(d, a.date, a.spends, now); break
    case 'recap/none': recap(d, a.date, [], now); break
    case 'balance/check': {
      const p = currentPeriod(d)
      if (p) p.checks.push({ date: a.date, actual: a.actual, diff: remaining(p) - a.actual })
      break
    }
    case 'pot/add': d.pots.push(a.pot); break
    case 'pot/update': { const p = d.pots.find(x => x.id === a.id); if (p) Object.assign(p, a.patch); break }
    case 'pot/delete': d.pots = d.pots.filter(p => p.id !== a.id); break
    case 'withdraw/add': d.withdrawals.push(a.withdrawal); break
    case 'withdraw/delete': d.withdrawals = d.withdrawals.filter(w => w.id !== a.id); break
    case 'moneyMission/claim': grant(d, `mmission:${a.weekStart}`, XP.moneyMission, 'Misi hemat mingguan', now); break
    case 'settings/update': d.settings = { ...d.settings, ...a.patch }; break
    case 'year/start': startYear(d, a.year); break
    case 'reminders/sent': d.remindersSent = [...d.remindersSent, ...a.keys].slice(-200); break
    case 'data/replace': return structuredClone(a.data)
  }
  for (const b of evaluateBadges(d, today)) if (!d.badges.includes(b)) d.badges.push(b)
  return d
}

export function apply(data: AppData, a: Action, now: Date): AppData {
  return reduce(structuredClone(data), a, now)
}
