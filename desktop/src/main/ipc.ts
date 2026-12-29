import { ipcMain, shell, dialog, app, BrowserWindow } from 'electron'
import type { Storage } from './storage'
import type { AppData } from '../core/types'
import { toISODate } from '../core/dates'

export interface MainState { data: AppData }

export function registerIpc(storage: Storage, state: MainState, getWin: () => BrowserWindow | null) {
  ipcMain.handle('data:load', () => state.data)
  ipcMain.handle('data:save', (_e, d: AppData) => {
    // The renderer may save a snapshot taken before main recorded sent reminders: keep both.
    const sent = [...new Set([...state.data.remindersSent, ...d.remindersSent])].slice(-200)
    state.data = { ...d, remindersSent: sent }
    storage.save(state.data)
  })
  ipcMain.handle('data:openFolder', () => shell.openPath(storage.dir))
  ipcMain.handle('data:export', async () => {
    const win = getWin()
    const r = await dialog.showSaveDialog(win!, {
      title: 'Simpan backup',
      defaultPath: `hidup-2027-backup-${toISODate(new Date())}.json`,
      filters: [{ name: 'Backup Hidup 2027', extensions: ['json'] }]
    })
    if (r.canceled || !r.filePath) return false
    storage.exportTo(r.filePath)
    return true
  })
  ipcMain.handle('data:import', async () => {
    const win = getWin()
    const r = await dialog.showOpenDialog(win!, { title: 'Pulihkan backup', filters: [{ name: 'Backup Hidup 2027', extensions: ['json'] }], properties: ['openFile'] })
    if (r.canceled || !r.filePaths[0]) return null
    try {
      state.data = storage.importFrom(r.filePaths[0])
      return state.data
    } catch {
      return null
    }
  })
  ipcMain.handle('app:autostart', (_e, on: boolean) => {
    if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: on })
  })
  ipcMain.handle('app:version', () => app.getVersion())
}
