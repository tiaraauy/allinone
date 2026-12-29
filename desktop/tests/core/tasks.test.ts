import { occursOn, occurrencesOn, unfinishedBefore, doneCount, weekRows } from '../../src/core/tasks'
import { mkData, mkTask } from './helpers'

test('weekday repeat respects days, skipDates and until', () => {
  const t = mkTask({ id: 'a', date: '2027-05-10', repeat: { kind: 'weekdays', days: [1, 3, 5] }, skipDates: ['2027-05-14'], until: '2027-05-20' })
  expect(occursOn(t, '2027-05-12')).toBe(true)
  expect(occursOn(t, '2027-05-11')).toBe(false)
  expect(occursOn(t, '2027-05-14')).toBe(false)
  expect(occursOn(t, '2027-05-24')).toBe(false)
  expect(occursOn(t, '2027-05-03')).toBe(false)
})

test('weekly repeats on the weekday of its start date', () => {
  const t = mkTask({ id: 'w', date: '2027-05-12', repeat: { kind: 'weekly' } })
  expect(occursOn(t, '2027-05-19')).toBe(true)
  expect(occursOn(t, '2027-05-13')).toBe(false)
})

test('override changes only that day', () => {
  const d = mkData()
  d.tasks.push(mkTask({ id: 'm', title: 'Mock test', date: '2027-05-10', repeat: { kind: 'daily' }, overrides: { '2027-05-14': { title: 'Mock test full' } } }))
  expect(occurrencesOn(d, '2027-05-14')[0].title).toBe('Mock test full')
  expect(occurrencesOn(d, '2027-05-12')[0].title).toBe('Mock test')
})

test('occurrences sorted by time, untimed last, with done state', () => {
  const d = mkData()
  d.tasks.push(mkTask({ id: 'x', date: '2027-05-12' }))
  d.tasks.push(mkTask({ id: 'y', date: '2027-05-12', time: '19:00' }))
  d.tasks.push(mkTask({ id: 'z', date: '2027-05-12', time: '08:00', doneAt: '2027-05-12T08:30:00' }))
  const occ = occurrencesOn(d, '2027-05-12')
  expect(occ.map(o => o.task.id)).toEqual(['z', 'y', 'x'])
  expect(occ[0].done).toBe(true)
})

test('unfinishedBefore: only undone, non-repeating, non-dismissed, past', () => {
  const d = mkData()
  d.tasks.push(mkTask({ id: 'old', date: '2027-05-11' }))
  d.tasks.push(mkTask({ id: 'rep', date: '2027-05-01', repeat: { kind: 'daily' } }))
  d.tasks.push(mkTask({ id: 'dis', date: '2027-05-11', dismissed: true }))
  d.tasks.push(mkTask({ id: 'done', date: '2027-05-11', doneAt: '2027-05-11T10:00:00' }))
  d.tasks.push(mkTask({ id: 'today', date: '2027-05-12' }))
  expect(unfinishedBefore(d, '2027-05-12').map(o => o.task.id)).toEqual(['old'])
})

test('doneCount counts completions and done singles per plan in range', () => {
  const d = mkData()
  d.tasks.push(mkTask({ id: 'r', date: '2027-05-01', repeat: { kind: 'daily' }, planId: 'ielts' }))
  d.tasks.push(mkTask({ id: 's', date: '2027-05-03', planId: 'ielts', doneAt: '2027-05-03T09:00:00' }))
  d.tasks.push(mkTask({ id: 'o', date: '2027-05-03', planId: 'kkn', doneAt: '2027-05-03T09:00:00' }))
  d.completions.push({ taskId: 'r', date: '2027-05-02', at: 'x' }, { taskId: 'r', date: '2027-05-04', at: 'x' }, { taskId: 'r', date: '2027-04-30', at: 'x' })
  expect(doneCount(d, { planId: 'ielts', from: '2027-05-01', to: '2027-05-31' })).toBe(3)
})

test('weekRows gives 7 rows Mon-Sun', () => {
  const rows = weekRows(mkData(), '2027-05-12')
  expect(rows.map(r => r.date)).toEqual(['2027-05-10', '2027-05-11', '2027-05-12', '2027-05-13', '2027-05-14', '2027-05-15', '2027-05-16'])
})
