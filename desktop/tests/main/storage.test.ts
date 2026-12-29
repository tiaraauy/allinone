import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createStorage } from '../../src/main/storage'
import { createEmptyData } from '../../src/core/data'

let dir: string
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hidup-')) })
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

test('load on empty dir creates empty data file', () => {
  const s = createStorage(dir)
  expect(s.load()).toEqual(createEmptyData())
  expect(fs.existsSync(path.join(dir, 'data.json'))).toBe(true)
})

test('save then load round-trips and leaves no tmp file', () => {
  const s = createStorage(dir)
  const d = createEmptyData(); d.settings.name = 'Rubah'
  s.save(d)
  expect(s.load().settings.name).toBe('Rubah')
  expect(fs.existsSync(path.join(dir, 'data.json.tmp'))).toBe(false)
})

test('corrupt file falls back to newest backup and is kept aside', () => {
  const good = createEmptyData(); good.settings.name = 'dari backup'
  fs.mkdirSync(path.join(dir, 'backups'))
  fs.writeFileSync(path.join(dir, 'backups', 'data-2027-05-10.json'), JSON.stringify(createEmptyData()))
  fs.writeFileSync(path.join(dir, 'backups', 'data-2027-05-11.json'), JSON.stringify(good))
  fs.writeFileSync(path.join(dir, 'data.json'), '{"version":1, "tasks": [')
  const d = createStorage(dir).load()
  expect(d.settings.name).toBe('dari backup')
  const names = fs.readdirSync(dir)
  expect(names.some(n => n.startsWith('data.corrupt-'))).toBe(true)
  expect(JSON.parse(fs.readFileSync(path.join(dir, 'data.json'), 'utf8')).settings.name).toBe('dari backup')
})

test('backups keep the newest 7', () => {
  const s = createStorage(dir)
  s.load()
  for (let i = 1; i <= 9; i++) s.backupNow(`2027-05-0${i}`)
  const files = fs.readdirSync(path.join(dir, 'backups')).sort()
  expect(files.length).toBe(7)
  expect(files[0]).toBe('data-2027-05-03.json')
})

test('import of invalid file throws and keeps data', () => {
  const s = createStorage(dir)
  const d = createEmptyData(); d.settings.name = 'asli'; s.save(d)
  const bad = path.join(dir, 'bad.json'); fs.writeFileSync(bad, '"hello"')
  expect(() => s.importFrom(bad)).toThrow('invalid')
  expect(s.load().settings.name).toBe('asli')
})

test('export then import restores data', () => {
  const s = createStorage(dir)
  const d = createEmptyData(); d.settings.name = 'ekspor'; s.save(d)
  const out = path.join(dir, 'ex.json'); s.exportTo(out)
  s.save(createEmptyData())
  expect(s.importFrom(out).settings.name).toBe('ekspor')
  expect(s.load().settings.name).toBe('ekspor')
})
