import { parseRupiah, formatRupiah, formatShort, remaining, safeToday, spentTotal, savingsTotal, leftover, savedInPeriod, bestSaving, suggestSplit, potRemaining, weekSpends, currentPeriod } from '../../src/core/money'
import type { Period } from '../../src/core/types'
import { mkData } from './helpers'

const mkPeriod = (p: Partial<Period> = {}): Period => ({
  id: 'p1', start: '2027-04-27', expectedNext: '2027-05-27', amount: 2000000, carriedIn: 0,
  budgets: { 'pot-makan': 900000 }, setAside: { ielts: 400000 },
  spends: [{ id: 's1', date: '2027-05-01', amount: 802000, potId: 'pot-makan' }],
  recapDays: [], checks: [], leftoverSaved: {}, closed: false, ...p
})

test('parseRupiah understands Indonesian input', () => {
  expect(parseRupiah('18.000')).toBe(18000)
  expect(parseRupiah('18rb')).toBe(18000)
  expect(parseRupiah('Rp 18.000')).toBe(18000)
  expect(parseRupiah('1,5jt')).toBe(1500000)
  expect(parseRupiah('2.000.000')).toBe(2000000)
  expect(parseRupiah('25 ribu')).toBe(25000)
  expect(parseRupiah('12000')).toBe(12000)
  expect(parseRupiah('abc')).toBeNull()
  expect(parseRupiah('0')).toBeNull()
  expect(parseRupiah('-5000')).toBeNull()
  expect(parseRupiah('')).toBeNull()
})

test('formatting', () => {
  expect(formatRupiah(18000)).toBe('Rp 18.000')
  expect(formatRupiah(2000000)).toBe('Rp 2.000.000')
  expect(formatShort(18000)).toBe('Rp 18rb')
  expect(formatShort(1600000)).toBe('Rp 1,6jt')
  expect(formatShort(500)).toBe('Rp 500')
})

test('remaining and safe-to-spend', () => {
  const p = mkPeriod()
  expect(remaining(p)).toBe(798000)
  expect(safeToday(p, '2027-05-08')).toBe(42000)
})

test('safe-to-spend never negative and handles past expected date', () => {
  expect(safeToday(mkPeriod({ amount: 1152000 }), '2027-05-08')).toBe(0)
  expect(safeToday(mkPeriod({ amount: 1232000 }), '2027-05-28')).toBe(30000)
  expect(safeToday(mkPeriod({ amount: 1232000 }), '2027-05-27')).toBe(30000)
})

test('balance check difference counts as untracked spend', () => {
  const p = mkPeriod({ checks: [{ date: '2027-05-09', actual: 700000, diff: 98000 }] })
  expect(spentTotal(p)).toBe(900000)
  expect(remaining(p)).toBe(700000)
})

test('savings totals, leftover and best saving', () => {
  const d = mkData()
  d.periods.push(mkPeriod({ closed: true, leftoverSaved: { ielts: 85000 } }))
  d.periods.push(mkPeriod({ id: 'p2', start: '2027-05-27', expectedNext: '2027-06-27', setAside: { ielts: 100000 }, spends: [] }))
  d.withdrawals.push({ id: 'w', potId: 'ielts', date: '2027-06-01', amount: 300000 })
  expect(savingsTotal(d, 'ielts')).toBe(285000)
  expect(savedInPeriod(d.periods[0])).toBe(485000)
  expect(bestSaving(d)).toEqual({ amount: 485000, periodStart: '2027-04-27' })
  expect(leftover(mkPeriod({ amount: 1000000 }))).toBe(0)
  expect(currentPeriod(d)!.id).toBe('p2')
})

test('pot remaining and week spends', () => {
  const p = mkPeriod({ spends: [
    { id: 'a', date: '2027-05-10', amount: 20000, potId: 'pot-makan' },
    { id: 'b', date: '2027-05-12', amount: 30000, potId: 'pot-makan' },
    { id: 'c', date: '2027-05-12', amount: 5000, potId: 'pot-jajan' }
  ] })
  expect(potRemaining(p, 'pot-makan')).toBe(850000)
  const w = weekSpends(p, '2027-05-12')
  expect(w.length).toBe(7)
  expect(w[0]).toEqual({ date: '2027-05-10', total: 20000 })
  expect(w[2].total).toBe(35000)
})

test('suggestSplit rounds to 1000 and gives savings the rest', () => {
  const s = suggestSplit(2000000, [
    { id: 'm', name: 'Makan', icon: '', kind: 'spend', planId: null },
    { id: 't', name: 'Transport', icon: '', kind: 'spend', planId: null },
    { id: 'k', name: 'Kebutuhan', icon: '', kind: 'spend', planId: null },
    { id: 'j', name: 'Jajan', icon: '', kind: 'spend', planId: null },
    { id: 'sv', name: 'Tabungan', icon: '', kind: 'saving', planId: null }
  ])
  expect(s).toEqual({ m: 900000, t: 200000, k: 250000, j: 250000, sv: 400000 })
})
