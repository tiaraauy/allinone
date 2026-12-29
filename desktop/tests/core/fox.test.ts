import { foxLine } from '../../src/core/fox'

test('fox lines are deterministic and emoji-free', () => {
  const events = ['taskDone', 'missionDone', 'underBudget', 'potLow', 'milestone', 'idle'] as const
  for (const event of events)
    for (let seed = 0; seed < 12; seed++) {
      const a = foxLine({ page: 'dashboard', hour: 9, event, potName: 'Jajan', seed })
      expect(a).toBe(foxLine({ page: 'dashboard', hour: 9, event, potName: 'Jajan', seed }))
      expect(a.length).toBeGreaterThan(5)
      expect(/\p{Extended_Pictographic}/u.test(a)).toBe(false)
    }
  expect(foxLine({ page: 'keuangan', hour: 9, event: 'potLow', potName: 'Jajan', seed: 1 })).toContain('Jajan')
})

test('catatan prompts exist', () => {
  expect(foxLine({ page: 'catatan', hour: 9, seed: 3 }).endsWith('?')).toBe(true)
})
