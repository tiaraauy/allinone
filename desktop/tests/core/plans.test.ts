import { planProgress, yearProgress, nextMilestone, upcomingDeadlines, isOverdue } from '../../src/core/plans'
import { mkData, mkPlan, mkMs } from './helpers'

test('progress from milestones, manual when none', () => {
  const p = mkPlan({ id: 'a', milestones: [mkMs('1', true), mkMs('2', true), mkMs('3', true), mkMs('4'), mkMs('5'), mkMs('6')] })
  expect(planProgress(p)).toBe(0.5)
  expect(planProgress(mkPlan({ id: 'b', manualPercent: 40 }))).toBe(0.4)
  expect(planProgress(mkPlan({ id: 'c' }))).toBe(0)
})

test('year progress over non-archived plans of the year', () => {
  const d = mkData()
  d.plans.push(mkPlan({ id: 'a', milestones: [mkMs('1', true), mkMs('2', true), mkMs('3', true), mkMs('4'), mkMs('5'), mkMs('6')] }))
  d.plans.push(mkPlan({ id: 'b', manualPercent: 40 }))
  d.plans.push(mkPlan({ id: 'x', archived: true, milestones: [mkMs('9')] }))
  d.plans.push(mkPlan({ id: 'y', year: 2028, milestones: [mkMs('8')] }))
  const yp = yearProgress(d, 2027)
  expect(yp.done).toBe(3)
  expect(yp.total).toBe(6)
  expect(yp.pct).toBeCloseTo(0.45)
  expect(yearProgress(mkData(), 2027).pct).toBe(0)
})

test('next milestone by order', () => {
  const p = mkPlan({ id: 'a', milestones: [mkMs('b', false, undefined, 2), mkMs('a', true, undefined, 1), mkMs('c', false, undefined, 3)] })
  expect(nextMilestone(p)!.id).toBe('b')
})

test('upcoming deadlines merges milestones, events and allowance', () => {
  const d = mkData()
  d.plans.push(mkPlan({ id: 'mag', milestones: [mkMs('daftar', false, '2027-05-18'), mkMs('late', false, '2027-05-01')] }))
  d.plans.push(mkPlan({ id: 'ielts', milestones: [mkMs('tes', false, '2027-06-06')] }))
  d.events.push({ id: 'e', title: 'Proposal KKN', date: '2027-05-25', planId: null })
  const up = upcomingDeadlines(d, '2027-05-12', 3)
  expect(up.map(u => u.date)).toEqual(['2027-05-18', '2027-05-25', '2027-06-06'])
  expect(up[0].daysLeft).toBe(6)
  expect(up[0].kind).toBe('milestone')
  expect(isOverdue(mkMs('late', false, '2027-05-01'), '2027-05-12')).toBe(true)
  expect(isOverdue(mkMs('ok', true, '2027-05-01'), '2027-05-12')).toBe(false)
})

test('allowance date appears from the current period', () => {
  const d = mkData()
  d.periods.push({ id: 'p', start: '2027-04-27', expectedNext: '2027-05-27', amount: 1, carriedIn: 0, budgets: {}, setAside: {}, spends: [], recapDays: [], checks: [], leftoverSaved: {}, closed: false })
  const up = upcomingDeadlines(d, '2027-05-12', 3)
  expect(up[0]).toMatchObject({ kind: 'allowance', date: '2027-05-27', title: 'Uang bulanan masuk' })
})
