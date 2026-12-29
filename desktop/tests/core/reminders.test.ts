import { dueReminders } from '../../src/core/reminders'
import { apply } from '../../src/core/actions'
import type { Period } from '../../src/core/types'
import { mkData, mkPlan, mkMs } from './helpers'

const period = (p: Partial<Period> = {}): Period => ({
  id: 'p', start: '2027-04-27', expectedNext: '2027-05-27', amount: 1000000, carriedIn: 0, budgets: {}, setAside: {},
  spends: [], recapDays: [], checks: [], leftoverSaved: {}, closed: false, ...p
})
const keys = (r: { key: string }[]) => r.map(x => x.key)

test('nightly recap reminder after recapTime, once, and not after recapping', () => {
  const d = mkData(); d.periods.push(period())
  expect(keys(dueReminders(d, new Date(2027, 4, 12, 20, 59)))).not.toContain('recap:2027-05-12')
  expect(keys(dueReminders(d, new Date(2027, 4, 12, 21, 5)))).toContain('recap:2027-05-12')
  d.remindersSent.push('recap:2027-05-12')
  expect(keys(dueReminders(d, new Date(2027, 4, 12, 21, 30)))).not.toContain('recap:2027-05-12')
  const r = apply(mkData(), { type: 'recap/none', date: '2027-05-12' }, new Date())
  r.periods.push(period({ recapDays: ['2027-05-12'] }))
  expect(keys(dueReminders(r, new Date(2027, 4, 12, 21, 5)))).not.toContain('recap:2027-05-12')
})

test('milestone due in 3 days', () => {
  const d = mkData()
  d.plans.push(mkPlan({ id: 'p', milestones: [mkMs('m', false, '2027-05-15')] }))
  expect(keys(dueReminders(d, new Date(2027, 4, 12, 9, 30)))).toContain('ms3:m')
  expect(keys(dueReminders(d, new Date(2027, 4, 12, 8, 30)))).not.toContain('ms3:m')
  expect(keys(dueReminders(d, new Date(2027, 4, 14, 9, 30)))).toContain('ms1:m')
})

test('allowance check from the 27th', () => {
  const d = mkData(); d.periods.push(period())
  expect(keys(dueReminders(d, new Date(2027, 4, 27, 10, 0)))).toContain('allowance:2027-05-27')
  expect(keys(dueReminders(d, new Date(2027, 4, 20, 10, 0)))).not.toContain('allowance:2027-05-20')
  d.periods.push(period({ id: 'q', start: '2027-05-27', expectedNext: '2027-06-27' }))
  d.periods[0].closed = true
  expect(keys(dueReminders(d, new Date(2027, 4, 28, 10, 0)))).not.toContain('allowance:2027-05-28')
})

test('weekly balance check on Sunday evening', () => {
  const d = mkData(); d.periods.push(period())
  expect(keys(dueReminders(d, new Date(2027, 4, 16, 19, 30)))).toContain('balance:2027-05-10')
  d.periods[0].checks.push({ date: '2027-05-14', actual: 1, diff: 0 })
  expect(keys(dueReminders(d, new Date(2027, 4, 16, 19, 30)))).not.toContain('balance:2027-05-10')
})

test('new year prompt in the first week of January', () => {
  const d = mkData(); d.plans.push(mkPlan({ id: 'p', year: 2027 }))
  expect(keys(dueReminders(d, new Date(2028, 0, 2, 10, 0)))).toContain('year:2028')
  expect(keys(dueReminders(d, new Date(2027, 0, 2, 10, 0)))).not.toContain('year:2027')
})
