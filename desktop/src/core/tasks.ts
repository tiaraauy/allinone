import type { AppData, Task } from './types'
import { type ISODate, weekday, weekStart, addDays } from './dates'

export interface Occurrence { task: Task; date: ISODate; done: boolean; title: string; time?: string; note?: string }

export function occursOn(task: Task, date: ISODate): boolean {
  if (!task.repeat) return date === task.date
  if (date < task.date) return false
  if (task.until && date > task.until) return false
  if (task.skipDates.includes(date)) return false
  switch (task.repeat.kind) {
    case 'daily':
      return true
    case 'weekdays':
      return task.repeat.days.includes(weekday(date))
    case 'weekly':
      return weekday(date) === weekday(task.date)
  }
}

export function completionAt(data: AppData, task: Task, date: ISODate): string | null {
  if (!task.repeat) return task.doneAt
  return data.completions.find(c => c.taskId === task.id && c.date === date)?.at ?? null
}

export function isDone(data: AppData, task: Task, date: ISODate): boolean {
  return completionAt(data, task, date) !== null
}

function toOcc(data: AppData, task: Task, date: ISODate): Occurrence {
  const o = task.overrides[date] ?? {}
  return {
    task,
    date,
    done: isDone(data, task, date),
    title: o.title ?? task.title,
    time: o.time ?? task.time,
    note: o.note ?? task.note
  }
}

export function occurrencesOn(data: AppData, date: ISODate): Occurrence[] {
  return data.tasks
    .filter(t => occursOn(t, date))
    .map(t => toOcc(data, t, date))
    .sort((a, b) => {
      if (a.time && b.time) return a.time.localeCompare(b.time)
      if (a.time) return -1
      if (b.time) return 1
      return a.task.createdAt.localeCompare(b.task.createdAt)
    })
}

export function unfinishedBefore(data: AppData, today: ISODate): Occurrence[] {
  return data.tasks
    .filter(t => !t.repeat && !t.doneAt && !t.dismissed && t.date < today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(t => toOcc(data, t, t.date))
}

export function doneCount(
  data: AppData,
  opts: { planId?: string; milestoneId?: string; from: ISODate; to: ISODate }
): number {
  const match = (t: Task) =>
    (opts.planId === undefined || t.planId === opts.planId) &&
    (opts.milestoneId === undefined || t.milestoneId === opts.milestoneId)
  const inRange = (d: ISODate) => d >= opts.from && d <= opts.to
  const byId = new Map(data.tasks.map(t => [t.id, t]))
  let n = 0
  for (const t of data.tasks) if (!t.repeat && t.doneAt && match(t) && inRange(t.date)) n++
  for (const c of data.completions) {
    const t = byId.get(c.taskId)
    if (t && t.repeat && match(t) && inRange(c.date)) n++
  }
  return n
}

export function weekRows(data: AppData, anyDate: ISODate): { date: ISODate; items: Occurrence[] }[] {
  const start = weekStart(anyDate)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i)
    return { date, items: occurrencesOn(data, date) }
  })
}
