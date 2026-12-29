export type ISODate = string

export const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
export const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
export const HARI_PANJANG = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

const pad = (n: number) => String(n).padStart(2, '0')

export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function fromISODate(s: ISODate): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(s: ISODate, n: number): ISODate {
  const d = fromISODate(s)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

export function weekday(s: ISODate): 1 | 2 | 3 | 4 | 5 | 6 | 7 {
  const w = fromISODate(s).getDay()
  return (w === 0 ? 7 : w) as 1 | 2 | 3 | 4 | 5 | 6 | 7
}

export function weekStart(s: ISODate): ISODate {
  return addDays(s, 1 - weekday(s))
}

export function daysBetween(a: ISODate, b: ISODate): number {
  return Math.round((fromISODate(b).getTime() - fromISODate(a).getTime()) / 86400000)
}

export function monthKey(s: ISODate): string {
  return s.slice(0, 7)
}

export function addMonthsSameDay(s: ISODate, n: number): ISODate {
  const [y, m, d] = s.split('-').map(Number)
  const target = new Date(y, m - 1 + n, 1)
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(d, last))
  return toISODate(target)
}

export function formatID(s: ISODate): string {
  const d = fromISODate(s)
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

export function formatDayLong(s: ISODate): string {
  const d = fromISODate(s)
  return `${HARI_PANJANG[weekday(s) - 1]}, ${d.getDate()} ${BULAN[d.getMonth()]}`
}

export function nowTime(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
