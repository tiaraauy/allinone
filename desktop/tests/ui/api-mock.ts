import type { AppData } from '../../src/core/types'

export function installApi(data: AppData) {
  const api = {
    load: vi.fn(async () => structuredClone(data)),
    save: vi.fn(async (_d: AppData) => {}),
    openDataFolder: vi.fn(async () => {}),
    exportBackup: vi.fn(async () => true),
    importBackup: vi.fn(async () => null),
    setAutostart: vi.fn(async (_on: boolean) => {}),
    version: vi.fn(async () => '1.0.0'),
    onDataReplaced: vi.fn()
  }
  ;(window as unknown as { api: typeof api }).api = api
  return api
}
