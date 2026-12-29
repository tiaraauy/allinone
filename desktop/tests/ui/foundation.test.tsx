import { render, screen, fireEvent, act } from '@testing-library/react'
import { Donut } from '../../src/renderer/ui/Donut'
import { Pixel } from '../../src/renderer/ui/Pixel'
import App from '../../src/renderer/App'
import { StoreProvider, useStore } from '../../src/renderer/store'
import { createEmptyData } from '../../src/core/data'
import { installApi } from './api-mock'

test('donut dash length matches value', () => {
  const { container } = render(<Donut value={0.38} size={96} color="#8b7cf6" />)
  const arc = container.querySelectorAll('circle')[1]
  const first = parseFloat(arc.getAttribute('stroke-dasharray')!.split(' ')[0])
  expect(Math.abs(first - 0.38 * 2 * Math.PI * 40)).toBeLessThan(0.5)
})

test('pixel sprite renders rects', () => {
  const { container } = render(<Pixel name="heart" />)
  expect(container.querySelectorAll('rect').length).toBeGreaterThan(0)
})

test('nav switches pages', async () => {
  installApi(createEmptyData())
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Tugas' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Tugas' })).toBeTruthy()
})

test('store debounces saves', async () => {
  vi.useFakeTimers()
  const api = installApi(createEmptyData())
  let dispatch: ReturnType<typeof useStore>['dispatch'] = () => {}
  function Probe() { dispatch = useStore().dispatch; return null }
  render(<StoreProvider><Probe /></StoreProvider>)
  await act(async () => { await vi.advanceTimersByTimeAsync(10) })
  act(() => { dispatch({ type: 'settings/update', patch: { name: 'A' } }) })
  act(() => { dispatch({ type: 'settings/update', patch: { name: 'B' } }) })
  await act(async () => { await vi.advanceTimersByTimeAsync(450) })
  expect(api.save).toHaveBeenCalledTimes(1)
  expect(api.save.mock.calls[0][0].settings.name).toBe('B')
  vi.useRealTimers()
})
