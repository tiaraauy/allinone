// Generates the pixel-fox app icon (PNG + ICO) and tray icon with no dependencies.
import fs from 'node:fs'
import zlib from 'node:zlib'

const half = ['.K.....', '.KK....', '.KOK...', '.KOOKKK', 'KOOOOOO', 'KOOOOOO', 'KOEEOOO', 'KOEEOOO', 'KPWWWWW', '.KWWWWK', '..KWWWW', '...KKKK', '..KOOWW', '.KOOOWW', '.KOOOWW', '.KKKKKK']
const grid = half.map(r => r + [...r].reverse().join(''))
const C = { K: [59, 45, 63], O: [242, 139, 80], W: [255, 248, 240], P: [255, 159, 184], E: [59, 45, 63] }

function crcTable() { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t }
const T = crcTable()
const crc = b => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }

function png(size, bg) {
  const cell = Math.floor(size / 18), ox = Math.floor((size - cell * 14) / 2), oy = Math.floor((size - cell * 16) / 2)
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const gx = Math.floor((x - ox) / cell), gy = Math.floor((y - oy) / cell)
      const ch = gy >= 0 && gy < 16 && gx >= 0 && gx < 14 && x >= ox && y >= oy ? grid[gy][gx] : '.'
      const i = y * (size * 4 + 1) + 1 + x * 4
      if (ch !== '.') { const [r, g, b] = C[ch]; raw[i] = r; raw[i + 1] = g; raw[i + 2] = b; raw[i + 3] = 255 }
      else if (bg) { const r = size * 0.22, cx = Math.min(x, size - 1 - x), cy = Math.min(y, size - 1 - y); const inside = cx >= r || cy >= r || (r - cx) ** 2 + (r - cy) ** 2 <= r * r; if (inside) { raw[i] = 233; raw[i + 1] = 226; raw[i + 2] = 253; raw[i + 3] = 255 } }
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

function ico(images) {
  const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4)
  let offset = 6 + images.length * 16
  const dirs = [], datas = []
  for (const [size, data] of images) {
    const d = Buffer.alloc(16); d[0] = size >= 256 ? 0 : size; d[1] = size >= 256 ? 0 : size; d.writeUInt16LE(1, 4); d.writeUInt16LE(32, 6); d.writeUInt32LE(data.length, 8); d.writeUInt32LE(offset, 12)
    offset += data.length; dirs.push(d); datas.push(data)
  }
  return Buffer.concat([head, ...dirs, ...datas])
}

fs.mkdirSync('build', { recursive: true }); fs.mkdirSync('resources', { recursive: true })
fs.writeFileSync('build/icon.png', png(256, true))
fs.writeFileSync('build/icon.ico', ico([256, 64, 48, 32, 16].map(s => [s, png(s, true)])))
fs.writeFileSync('resources/tray.png', png(32, false))
fs.writeFileSync('resources/icon.png', png(256, true))
console.log('icons written')
