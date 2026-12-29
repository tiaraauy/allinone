import type { AppData, Settings, Task, Plan, Period, Pot, Note, Milestone } from './types'

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  recapTime: '21:00',
  autostart: true,
  missionTarget: 3,
  missionBy: '12:00'
}

export function createEmptyData(): AppData {
  const pots: Pot[] = [
    { id: 'pot-makan', name: 'Makan', icon: 'rice', kind: 'spend', planId: null },
    { id: 'pot-transport', name: 'Transport', icon: 'bus', kind: 'spend', planId: null },
    { id: 'pot-kebutuhan', name: 'Kebutuhan', icon: 'bag', kind: 'spend', planId: null },
    { id: 'pot-jajan', name: 'Jajan', icon: 'boba', kind: 'spend', planId: null }
  ]
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    plans: [],
    tasks: [],
    completions: [],
    events: [],
    notes: [],
    pots,
    periods: [],
    withdrawals: [],
    xp: [],
    badges: [],
    missionSkips: [],
    remindersSent: []
  }
}

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const arr = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter(isObj) : [])
const withId = (v: unknown): Obj[] => arr(v).filter(o => typeof o.id === 'string' && o.id !== '')
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
const rec = <T>(v: unknown): Record<string, T> => (isObj(v) ? (v as Record<string, T>) : {})

function fixTask(o: Obj): Task {
  return {
    planId: null,
    milestoneId: null,
    repeat: null,
    doneAt: null,
    dismissed: false,
    createdAt: '',
    ...(o as Partial<Task>),
    title: String(o.title ?? ''),
    date: String(o.date ?? ''),
    skipDates: strArr(o.skipDates),
    overrides: rec(o.overrides)
  } as Task
}

function fixPlan(o: Obj): Plan {
  return {
    icon: 'star',
    color: 'lilac',
    year: 2027,
    manualPercent: null,
    archived: false,
    ...(o as Partial<Plan>),
    name: String(o.name ?? ''),
    milestones: withId(o.milestones).map(m => ({ doneAt: null, order: 0, ...(m as Partial<Milestone>), title: String(m.title ?? '') }) as Milestone)
  } as Plan
}

function fixPeriod(o: Obj): Period {
  return {
    carriedIn: 0,
    closed: false,
    ...(o as Partial<Period>),
    amount: Number(o.amount ?? 0),
    budgets: rec(o.budgets),
    setAside: rec(o.setAside),
    leftoverSaved: rec(o.leftoverSaved),
    spends: withId(o.spends) as unknown as Period['spends'],
    recapDays: strArr(o.recapDays),
    checks: arr(o.checks) as unknown as Period['checks']
  } as Period
}

export function parseData(raw: unknown): AppData | null {
  if (!isObj(raw) || raw.version !== 1) return null
  const base = createEmptyData()
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS, ...(isObj(raw.settings) ? (raw.settings as Partial<Settings>) : {}) },
    plans: withId(raw.plans).map(fixPlan),
    tasks: withId(raw.tasks).map(fixTask),
    completions: arr(raw.completions) as unknown as AppData['completions'],
    events: withId(raw.events) as unknown as AppData['events'],
    notes: withId(raw.notes).map(n => ({ category: 'iseng', pinned: false, ...(n as Partial<Note>), text: String(n.text ?? '') }) as Note),
    pots: Array.isArray(raw.pots) ? (withId(raw.pots) as unknown as Pot[]) : base.pots,
    periods: withId(raw.periods).map(fixPeriod),
    withdrawals: withId(raw.withdrawals) as unknown as AppData['withdrawals'],
    xp: arr(raw.xp) as unknown as AppData['xp'],
    badges: strArr(raw.badges),
    missionSkips: strArr(raw.missionSkips),
    remindersSent: strArr(raw.remindersSent)
  }
}
