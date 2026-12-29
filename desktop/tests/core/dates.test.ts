import { toISODate, addDays, weekday, weekStart, daysBetween, addMonthsSameDay, formatID } from '../../src/core/dates'

test('local date, not UTC, early morning', () => {
  expect(toISODate(new Date(2027, 4, 12, 6, 30))).toBe('2027-05-12')
})

test('arithmetic', () => {
  expect(addDays('2027-02-28', 1)).toBe('2027-03-01')
  expect(weekday('2027-05-12')).toBe(3)
  expect(weekStart('2027-05-16')).toBe('2027-05-10')
  expect(daysBetween('2027-05-12', '2027-05-27')).toBe(15)
  expect(addMonthsSameDay('2027-01-31', 1)).toBe('2027-02-28')
  expect(formatID('2027-05-12')).toBe('12 Mei 2027')
})
