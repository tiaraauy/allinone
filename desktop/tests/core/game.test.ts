import { levelInfo, streak, isPerfectDay, combo, dailyMission, savingsTitle, xpTotal, evaluateBadges } from '../../src/core/game'
import { mkData, mkTask, mkPlan, mkMs } from './helpers'

test('levels', () => {
  expect(levelInfo(0)).toEqual({ level: 1, into: 0, need: 200 })
  expect(levelInfo(199)).toEqual({ level: 1, into: 199, need: 200 })
  expect(levelInfo(200)).toEqual({ level: 2, into: 0, need: 250 })
  expect(levelInfo(460)).toEqual({ level: 3, into: 10, need: 300 })
})

const dayTask = (id: string, date: string, done: boolean) =>
  mkTask({ id, date, doneAt: done ? `${date}T10:00:00` : null })

test('streak skips empty days and starts from yesterday when today has none done', () => {
  const d = mkData()
  d.tasks.push(dayTask('mon', '2027-05-10', true), dayTask('tue', '2027-05-11', true), dayTask('thu', '2027-05-13', true), dayTask('fri', '2027-05-14', false))
  expect(streak(d, '2027-05-14')).toBe(3)
})

test('a day with scheduled undone tasks breaks the streak', () => {
  const d = mkData()
  d.tasks.push(dayTask('mon', '2027-05-10', true), dayTask('tue', '2027-05-11', false), dayTask('wed', '2027-05-12', true))
  expect(streak(d, '2027-05-12')).toBe(1)
})

test('perfect day and combo', () => {
  const d = mkData()
  d.tasks.push(dayTask('a', '2027-05-10', true), dayTask('b', '2027-05-11', true), mkTask({ id: 'c', date: '2027-05-11', doneAt: null }), dayTask('d', '2027-05-12', true), dayTask('e', '2027-05-13', true))
  expect(isPerfectDay(d, '2027-05-10')).toBe(true)
  expect(isPerfectDay(d, '2027-05-11')).toBe(false)
  expect(isPerfectDay(d, '2027-05-09')).toBe(false)
  expect(combo(d, '2027-05-13')).toBe(2)
})

test('daily mission counts tasks done before missionBy', () => {
  const d = mkData()
  d.tasks.push(mkTask({ id: 'a', date: '2027-05-12', doneAt: '2027-05-12T09:00:00' }))
  d.tasks.push(mkTask({ id: 'b', date: '2027-05-12', doneAt: '2027-05-12T13:00:00' }))
  d.tasks.push(mkTask({ id: 'r', date: '2027-05-01', repeat: { kind: 'daily' } }))
  d.completions.push({ taskId: 'r', date: '2027-05-12', at: '2027-05-12T11:59:00' })
  const m = dailyMission(d, '2027-05-12')
  expect(m).toEqual({ target: 3, doneBeforeBy: 2, complete: false, skipped: false })
})

test('savings titles', () => {
  expect(savingsTitle(0)).toBe('Pemula')
  expect(savingsTitle(100000)).toBe('Hemat Muda')
  expect(savingsTitle(500000)).toBe('Rubah Hemat')
  expect(savingsTitle(1500000)).toBe('Raja Celengan')
})

test('xp total and first-milestone badge', () => {
  const d = mkData()
  d.xp.push({ key: 'a', amount: 20, at: '', reason: '' }, { key: 'b', amount: 100, at: '', reason: '' })
  expect(xpTotal(d)).toBe(120)
  d.plans.push(mkPlan({ id: 'p', milestones: [mkMs('m', true)] }))
  expect(evaluateBadges(d, '2027-05-12')).toContain('first-milestone')
  expect(evaluateBadges(d, '2027-05-12')).toContain('plan-complete')
})
