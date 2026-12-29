import { app, BrowserWindow, Tray, Menu, Notification, nativeImage, dialog } from 'electron'
import { join } from 'node:path'
import fs from 'node:fs'
import { createStorage } from './storage'
import { registerIpc, type MainState } from './ipc'
import { dueReminders } from '../core/reminders'
import { apply } from '../core/actions'
import { toISODate } from '../core/dates'

const iconPath = (name: string) =>
  app.isPackaged ? join(process.resourcesPath, name) : join(__dirname, '../../resources', name)

let win: BrowserWindow | null = null
let tray: Tray | null = null
let quitting = false

const dataDir = process.env.HIDUP_DATA_DIR ?? join(app.getPath('documents'), 'Hidup 2027')
const storage = createStorage(dataDir)

function createWindow(): BrowserWindow {
  const w = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1100,
    minHeight: 720,
    title: 'Hidup 2027',
    icon: iconPath('icon.png'),
    backgroundColor: '#ffffff',
    autoHideMenuBar: true,
    show: !process.argv.includes('--hidden'),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })
  // Dev aid: HIDUP_SNAPSHOT=<png path> captures the window after load and quits.
  const snap = process.env.HIDUP_SNAPSHOT
  if (snap) {
    w.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        const img = await w.webContents.capturePage()
        fs.writeFileSync(snap, img.toPNG())
        quitting = true
        app.exit(0)
      }, Number(process.env.HIDUP_SNAPSHOT_DELAY ?? 1500))
    })
  }
  w.on('close', e => {
    if (!quitting) {
      e.preventDefault()
      w.hide()
    }
  })
  if (process.env.ELECTRON_RENDERER_URL) w.loadURL(process.env.ELECTRON_RENDERER_URL)
  else w.loadFile(join(__dirname, '../renderer/index.html'))
  return w
}

function show() {
  if (!win) return
  if (win.isMinimized()) win.restore()
  win.show()
  win.focus()
}

async function askQuit() {
  const r = await dialog.showMessageBox({
    type: 'question',
    buttons: ['Keluar', 'Batal'],
    defaultId: 1,
    cancelId: 1,
    title: 'Hidup 2027',
    message: 'Keluar dari Hidup 2027?',
    detail: 'Pengingat berhenti sampai aplikasi dibuka lagi.'
  })
  if (r.response === 0) {
    quitting = true
    app.quit()
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', show)
  app.whenReady().then(() => {
    app.setAppUserModelId('com.hidup2027.app')
    const state: MainState = { data: storage.load() }
    storage.backupNow(toISODate(new Date()))
    if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: state.data.settings.autostart, args: ['--hidden'] })
    registerIpc(storage, state, () => win)
    win = createWindow()

    tray = new Tray(nativeImage.createFromPath(iconPath('tray.png')))
    tray.setToolTip('Hidup 2027')
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Buka', click: show },
      { type: 'separator' },
      { label: 'Keluar', click: askQuit }
    ]))
    tray.on('click', show)

    let lastDay = toISODate(new Date())
    const tick = () => {
      const now = new Date()
      const day = toISODate(now)
      if (day !== lastDay) {
        storage.backupNow(day)
        lastDay = day
      }
      const due = dueReminders(state.data, now)
      if (due.length === 0) return
      for (const r of due) {
        if (Notification.isSupported()) {
          const n = new Notification({ title: r.title, body: r.body, icon: iconPath('icon.png') })
          n.on('click', show)
          n.show()
        }
      }
      state.data = apply(state.data, { type: 'reminders/sent', keys: due.map(r => r.key) }, now)
      storage.save(state.data)
      win?.webContents.send('data:replaced', state.data)
    }
    setTimeout(tick, 5000)
    setInterval(tick, 60_000)
  })
}

app.on('before-quit', () => {
  quitting = true
})
