import type { AppData } from './types'
import { toISODate, addDays, weekday, weekStart, nowTime } from './dates'
import { currentPeriod } from './money'

export interface Reminder { key: string; title: string; body: string }

export function dueReminders(data: AppData, now: Date): Reminder[] {
  const today = toISODate(now)
  const time = nowTime(now)
  const out: Reminder[] = []
  const p = currentPeriod(data)

  if (p && time >= data.settings.recapTime && !p.recapDays.includes(today))
    out.push({ key: `recap:${today}`, title: 'Waktunya rekap malam!', body: 'Catat belanja hari ini, cuma sebentar kok.' })

  if (p && today >= addDays(p.expectedNext, -3) && (now.getDate() >= 27 || today >= p.expectedNext))
    out.push({ key: `allowance:${today}`, title: 'Uang bulanan sudah masuk?', body: 'Kalau sudah, tekan "Uang bulanan masuk" biar jatahnya dihitung ulang.' })

  if (p && weekday(today) === 7 && time >= '19:00') {
    const ws = weekStart(today)
    if (!p.checks.some(c => c.date >= ws && c.date <= today))
      out.push({ key: `balance:${ws}`, title: 'Cocokkan saldo yuk', body: 'Isi sisa uang aslimu supaya angkanya tetap jujur.' })
  }

  if (time >= '09:00')
    for (const plan of data.plans) {
      if (plan.archived) continue
      for (const m of plan.milestones) {
        if (m.doneAt || !m.due) continue
        if (m.due === addDays(today, 3)) out.push({ key: `ms3:${m.id}`, title: `${m.title}: 3 hari lagi`, body: `Tahapan rencana ${plan.name}. Pelan-pelan, masih ada waktu.` })
        if (m.due === addDays(today, 1)) out.push({ key: `ms1:${m.id}`, title: `${m.title}: besok!`, body: `Tahapan rencana ${plan.name}. Semangat, kamu bisa!` })
      }
    }

  const y = now.getFullYear()
  if (now.getMonth() === 0 && now.getDate() <= 7 && data.plans.some(pl => pl.year === y - 1 && !pl.archived) && !data.plans.some(pl => pl.year === y))
    out.push({ key: `year:${y}`, title: `Selamat datang di ${y}!`, body: `Yuk mulai rencana ${y}. Rencana tahun lalu akan disimpan rapi.` })

  return out.filter(r => !data.remindersSent.includes(r.key))
}
