import { contextBridge, ipcRenderer } from 'electron'
import type { AppData } from '../core/types'

const api = {
  load: (): Promise<AppData> => ipcRenderer.invoke('data:load'),
  save: (d: AppData): Promise<void> => ipcRenderer.invoke('data:save', d),
  openDataFolder: (): Promise<void> => ipcRenderer.invoke('data:openFolder'),
  exportBackup: (): Promise<boolean> => ipcRenderer.invoke('data:export'),
  importBackup: (): Promise<AppData | null> => ipcRenderer.invoke('data:import'),
  setAutostart: (on: boolean): Promise<void> => ipcRenderer.invoke('app:autostart', on),
  version: (): Promise<string> => ipcRenderer.invoke('app:version'),
  onDataReplaced: (cb: (d: AppData) => void) => {
    ipcRenderer.on('data:replaced', (_e, d: AppData) => cb(d))
  }
}

export type Api = typeof api
contextBridge.exposeInMainWorld('api', api)
