import type { ISODate } from './dates'
export type { ISODate }

export type SpriteName = string
export type PastelKey = 'pink' | 'lilac' | 'mint' | 'peach' | 'sky' | 'lemon'

export type Repeat = { kind: 'daily' } | { kind: 'weekdays'; days: number[] } | { kind: 'weekly' }

export interface TaskOverride { title?: string; time?: string; note?: string }

export interface Task {
  id: string
  title: string
  planId: string | null
  milestoneId: string | null
  date: ISODate
  time?: string
  note?: string
  repeat: Repeat | null
  until?: ISODate
  doneAt: string | null
  skipDates: ISODate[]
  overrides: Record<ISODate, TaskOverride>
  dismissed: boolean
  createdAt: string
}

export interface Completion { taskId: string; date: ISODate; at: string }

export interface Milestone { id: string; title: string; due?: ISODate; doneAt: string | null; order: number }

export interface Plan {
  id: string
  name: string
  icon: SpriteName
  color: PastelKey
  year: number
  targetDate?: ISODate
  manualPercent: number | null
  savingsTarget?: number
  milestones: Milestone[]
  archived: boolean
}

export interface CalEvent { id: string; title: string; date: ISODate; time?: string; planId: string | null }

export interface Note {
  id: string
  text: string
  category: 'motivasi' | 'iseng'
  pinned: boolean
  date: ISODate
  sticker?: string
  promptAnswer?: boolean
}

export interface Pot { id: string; name: string; icon: SpriteName; kind: 'spend' | 'saving'; planId: string | null }

export interface Spend { id: string; date: ISODate; amount: number; potId: string; name?: string }

export interface BalanceCheck { date: ISODate; actual: number; diff: number }

export interface Period {
  id: string
  start: ISODate
  expectedNext: ISODate
  amount: number
  carriedIn: number
  budgets: Record<string, number>
  setAside: Record<string, number>
  spends: Spend[]
  recapDays: ISODate[]
  checks: BalanceCheck[]
  leftoverSaved: Record<string, number>
  closed: boolean
}

export interface Withdrawal { id: string; potId: string; date: ISODate; amount: number; note?: string }

export interface XpEvent { key: string; amount: number; at: string; reason: string }

export interface Settings {
  name: string
  recapTime: string
  autostart: boolean
  missionTarget: number
  missionBy: string
}

export interface AppData {
  version: 1
  settings: Settings
  plans: Plan[]
  tasks: Task[]
  completions: Completion[]
  events: CalEvent[]
  notes: Note[]
  pots: Pot[]
  periods: Period[]
  withdrawals: Withdrawal[]
  xp: XpEvent[]
  badges: string[]
  missionSkips: ISODate[]
  remindersSent: string[]
}
