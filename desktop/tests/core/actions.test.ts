import { apply } from '../../src/core/actions'
import { xpTotal } from '../../src/core/game'
import { occurrencesOn } from '../../src/core/tasks'
import type { Period } from '../../src/core/types'
import { mkData, mkTask, mkPlan, mkMs } from './helpers'

const now = new Date(2027, 4, 12, 9, 0)

test('toggling a task back and forth never farms XP', () => {
  let d = mkData()
  d.tasks.push(mkTask({ id: 't', date: '2027-05-12' }))
  d = apply(d, { type: 'task/toggle', id: 't', date: '2027-05-12' }, now)
  d = apply(d, { type: 'task/toggle', id: 't', date: '2027-05-12' }, now)
  expect(xpTotal(d)).toBe(0)
  d = apply(d, { type: 'task/toggle', id: 't', date: '2027-05-12' }, now)
  expect(xpTotal(d)).toBe(20)
  expect(d.tasks[0].doneAt).not.toBeNull()
})

test('repeating toggle writes a completion for that date only', () => {
  let d = mkData()
  d.tasks.push(mkTask({ id: 'r', date: '2027-05-10', repeat: { kind: 'daily' } }))
  d = apply(d, { type: 'task/toggle', id: 'r', date: '2027-05-12' }, now)
  expect(occurrencesOn(d, '2027-05-12')[0].done).toBe(true)
  expect(occurrencesOn(d, '2027-05-13')[0].done).toBe(false)
})

test('editing only this day vs this day and future', () => {
  let d = mkData()
  d.tasks.push(mkTask({ id: 'r', title: 'Mock test', date: '2027-05-10', repeat: { kind: 'daily' } }))
  d = apply(d, { type: 'task/update', id: 'r', patch: { title: 'Mock full' }, scope: 'thisDay', date: '2027-05-14' }, now)
  expect(occurrencesOn(d, '2027-05-14')[0].title).toBe('Mock full')
  expect(occurrencesOn(d, '2027-05-15')[0].title).toBe('Mock test')
  d = apply(d, { type: 'task/update', id: 'r', patch: { title: 'Mock baru' }, scope: 'future', date: '2027-05-16' }, now)
  expect(occurrencesOn(d, '2027-05-12').map(o => o.title)).toEqual(['Mock test'])
  expect(occurrencesOn(d, '2027-05-17').map(o => o.title)).toEqual(['Mock baru'])
})

test('deleting only this day skips it', () => {
  let d = mkData()
  d.tasks.push(mkTask({ id: 'r', date: '2027-05-10', repeat: { kind: 'daily' } }))
  d = apply(d, { type: 'task/delete', id: 'r', scope: 'thisDay', date: '2027-05-12' }, now)
  expect(occurrencesOn(d, '2027-05-12').length).toBe(0)
  expect(occurrencesOn(d, '2027-05-13').length).toBe(1)
})

const period = (p: Partial<Period> = {}): Period => ({
  id: 'p1', start: '2027-04-27', expectedNext: '2027-05-27', amount: 1000000, carriedIn: 0,
  budgets: { 'pot-makan': 500000 }, setAside: {}, spends: [{ id: 's', date: '2027-05-01', amount: 915000, potId: 'pot-makan' }],
  recapDays: [], checks: [], leftoverSaved: {}, closed: false, ...p
})

test('starting a period splits leftover into savings and carry-over', () => {
  let d = mkData()
  d.periods.push(period())
  d = apply(d, { type: 'period/start', amount: 2000000, date: '2027-05-27', leftoverToSavings: { ielts: 50000 } }, now)
  expect(d.periods[0].closed).toBe(true)
  expect(d.periods[0].leftoverSaved.ielts).toBe(50000)
  expect(d.periods[1].carriedIn).toBe(35000)
  expect(d.periods[1].expectedNext).toBe('2027-06-27')
  expect(d.periods[1].budgets).toEqual({ 'pot-makan': 500000 })
})

test('recap none under safe gives +15 once', () => {
  let d = mkData()
  d.periods.push(period({ spends: [] }))
  d = apply(d, { type: 'recap/none', date: '2027-05-12' }, now)
  d = apply(d, { type: 'recap/none', date: '2027-05-12' }, now)
  expect(xpTotal(d)).toBe(15)
  expect(d.periods[0].recapDays).toEqual(['2027-05-12'])
})

test('recap over the safe amount gives no XP but records spends', () => {
  let d = mkData()
  d.periods.push(period({ spends: [] }))
  d = apply(d, { type: 'recap/save', date: '2027-05-12', spends: [{ id: 'x', date: '2027-05-12', amount: 900000, potId: 'pot-makan' }] }, now)
  expect(xpTotal(d)).toBe(0)
  expect(d.periods[0].spends.length).toBe(1)
})

test('balance check stores the difference', () => {
  let d = mkData()
  d.periods.push(period())
  d = apply(d, { type: 'balance/check', date: '2027-05-12', actual: 50000 }, now)
  expect(d.periods[0].checks[0]).toEqual({ date: '2027-05-12', actual: 50000, diff: 35000 })
})

test('milestone toggle gives 100 XP and the first badge', () => {
  let d = mkData()
  d.plans.push(mkPlan({ id: 'p', milestones: [mkMs('m1'), mkMs('m2')] }))
  d = apply(d, { type: 'milestone/toggle', planId: 'p', id: 'm1' }, now)
  expect(xpTotal(d)).toBe(100)
  expect(d.badges).toContain('first-milestone')
  d = apply(d, { type: 'milestone/toggle', planId: 'p', id: 'm1' }, now)
  expect(xpTotal(d)).toBe(0)
  expect(d.badges).toContain('first-milestone')
})

test('mission claim only when complete, once', () => {
  let d = mkData()
  for (const id of ['a', 'b', 'c']) d.tasks.push(mkTask({ id, date: '2027-05-12' }))
  d = apply(d, { type: 'mission/claim', date: '2027-05-12' }, now)
  expect(xpTotal(d)).toBe(0)
  for (const id of ['a', 'b', 'c']) d = apply(d, { type: 'task/toggle', id, date: '2027-05-12' }, now)
  d = apply(d, { type: 'mission/claim', date: '2027-05-12' }, now)
  d = apply(d, { type: 'mission/claim', date: '2027-05-12' }, now)
  expect(xpTotal(d)).toBe(60 + 50)
})

test('note prompt XP once per day', () => {
  let d = mkData()
  const n = (id: string) => ({ id, text: 'bangga', category: 'motivasi' as const, pinned: false, date: '2027-05-12', promptAnswer: true })
  d = apply(d, { type: 'note/add', note: n('1') }, now)
  d = apply(d, { type: 'note/add', note: n('2') }, now)
  expect(xpTotal(d)).toBe(10)
})

test('year start archives last year and copies unfinished plans', () => {
  let d = mkData()
  d.plans.push(mkPlan({ id: 'done', milestones: [mkMs('a', true)] }))
  d.plans.push(mkPlan({ id: 'open', name: 'Jerman', milestones: [mkMs('b', true), mkMs('c')] }))
  d = apply(d, { type: 'year/start', year: 2028 }, now)
  expect(d.plans.filter(p => p.year === 2027).every(p => p.archived)).toBe(true)
  const copied = d.plans.filter(p => p.year === 2028)
  expect(copied.map(p => p.name)).toEqual(['Jerman'])
  expect(copied[0].milestones.map(m => m.title)).toEqual(['c'])
})

test('apply does not mutate the input', () => {
  const d = mkData()
  d.tasks.push(mkTask({ id: 't', date: '2027-05-12' }))
  const before = JSON.stringify(d)
  apply(d, { type: 'task/toggle', id: 't', date: '2027-05-12' }, now)
  expect(JSON.stringify(d)).toBe(before)
})
