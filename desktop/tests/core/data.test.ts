import { createEmptyData, parseData } from '../../src/core/data'

test('empty data has default pots and settings', () => {
  const d = createEmptyData()
  expect(d.pots.filter(p => p.kind === 'spend').map(p => p.name)).toEqual(['Makan', 'Transport', 'Kebutuhan', 'Jajan'])
  expect(d.settings.recapTime).toBe('21:00')
  expect(d.settings.autostart).toBe(true)
  expect(d.version).toBe(1)
})

test('parseData fills missing task fields', () => {
  const d = parseData({ version: 1, tasks: [{ id: 'a', title: 'x', date: '2027-01-01' }] })!
  expect(d.tasks[0].skipDates).toEqual([])
  expect(d.tasks[0].repeat).toBeNull()
  expect(d.tasks[0].overrides).toEqual({})
  expect(d.settings.recapTime).toBe('21:00')
})

test('parseData rejects non-objects and wrong version', () => {
  expect(parseData('nope')).toBeNull()
  expect(parseData({ version: 2 })).toBeNull()
})

test('parseData drops entries without id', () => {
  expect(parseData({ version: 1, notes: [{ text: 'no id' }] })!.notes.length).toBe(0)
})
