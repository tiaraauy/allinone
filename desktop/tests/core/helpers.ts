import { createEmptyData } from '../../src/core/data'
import type { AppData, Task, Plan, Milestone } from '../../src/core/types'

export const mkData = (): AppData => createEmptyData()

export function mkTask(p: Partial<Task> & { id: string; date: string }): Task {
  return {
    title: p.id, planId: null, milestoneId: null, repeat: null, doneAt: null,
    skipDates: [], overrides: {}, dismissed: false, createdAt: '2027-01-01T00:00:00', ...p
  }
}

export function mkMs(id: string, done = false, due?: string, order = 0): Milestone {
  return { id, title: id, due, doneAt: done ? '2027-01-01T10:00:00' : null, order }
}

export function mkPlan(p: Partial<Plan> & { id: string }): Plan {
  return { name: p.id, icon: 'book', color: 'sky', year: 2027, manualPercent: null, milestones: [], archived: false, ...p }
}
