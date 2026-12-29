import fs from 'node:fs'
import path from 'node:path'
import type { AppData } from '../core/types'
import type { ISODate } from '../core/dates'
import { createEmptyData, parseData } from '../core/data'

const KEEP = 7

export interface Storage {
  load(): AppData
  save(data: AppData): void
  backupNow(today: ISODate): void
  exportTo(file: string): void
  importFrom(file: string): AppData
  dir: string
}

function readParsed(file: string): AppData | null {
  try {
    return parseData(JSON.parse(fs.readFileSync(file, 'utf8')))
  } catch {
    return null
  }
}

export function createStorage(dir: string): Storage {
  const file = path.join(dir, 'data.json')
  const tmp = file + '.tmp'
  const backups = path.join(dir, 'backups')

  const writeAtomic = (data: AppData) => {
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(tmp, JSON.stringify(data, null, 1), 'utf8')
    fs.renameSync(tmp, file)
  }

  const backupFiles = () =>
    fs.existsSync(backups)
      ? fs.readdirSync(backups).filter(n => /^data-\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort()
      : []

  return {
    dir,
    load() {
      if (!fs.existsSync(file)) {
        const fresh = createEmptyData()
        writeAtomic(fresh)
        return fresh
      }
      const d = readParsed(file)
      if (d) return d
      // Corrupt: keep the bad file aside, recover from the newest valid backup.
      fs.renameSync(file, path.join(dir, `data.corrupt-${Date.now()}.json`))
      for (const name of backupFiles().reverse()) {
        const b = readParsed(path.join(backups, name))
        if (b) {
          writeAtomic(b)
          return b
        }
      }
      const fresh = createEmptyData()
      writeAtomic(fresh)
      return fresh
    },
    save(data) {
      writeAtomic(data)
    },
    backupNow(today) {
      if (!fs.existsSync(file)) return
      fs.mkdirSync(backups, { recursive: true })
      const target = path.join(backups, `data-${today}.json`)
      if (!fs.existsSync(target)) fs.copyFileSync(file, target)
      const all = backupFiles()
      for (const old of all.slice(0, Math.max(0, all.length - KEEP))) fs.rmSync(path.join(backups, old))
    },
    exportTo(out) {
      fs.copyFileSync(file, out)
    },
    importFrom(src) {
      const d = readParsed(src)
      if (!d) throw new Error('invalid')
      writeAtomic(d)
      return d
    }
  }
}
