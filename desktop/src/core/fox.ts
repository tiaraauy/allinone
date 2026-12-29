export type FoxEvent = 'taskDone' | 'missionDone' | 'underBudget' | 'potLow' | 'milestone' | 'idle'

export interface FoxContext { page: string; hour: number; event?: FoxEvent; potName?: string; seed: number }

const POOLS: Record<FoxEvent, string[]> = {
  taskDone: ['Yeay, satu beres! Lanjut pelan-pelan ya~', 'Mantap! Rubah ikut senang.', 'Keren, satu langkah lebih dekat!', 'Hore! Tugasnya sudah tuntas.', 'Kerja bagus, istirahat sebentar juga boleh.'],
  missionDone: ['Misi selesai! Petinya terbuka~', 'Wah, misi hari ini tuntas. Hebat!', 'Peti harta untukmu! Kamu luar biasa.', 'Misi beres sebelum siang, keren banget!', 'Rubah bangga sama kamu hari ini.'],
  underBudget: ['Hari ini hemat, mantap!', 'Di bawah jatah, celenganmu senang~', 'Pintar atur uang, rubah salut!', 'Hemat hari ini, aman sampai akhir bulan.', 'Keren, dompetmu tersenyum.'],
  potLow: ['Pos {pot} tinggal sedikit nih. Pelan-pelan ya~', 'Psst, pos {pot} hampir habis. Kita hemat bareng?', 'Pos {pot} menipis, coba cari alternatif yang lebih murah yuk.', 'Pos {pot} sudah banyak terpakai. Masih aman kok kalau hati-hati.', 'Sisa pos {pot} sedikit, rubah percaya kamu bisa atur.'],
  milestone: ['Satu tahapan selesai! Ini pencapaian besar.', 'Tahapan tuntas, rubah menari~', 'Wah, rencanamu makin dekat!', 'Hebat! Tahap berikutnya pasti bisa juga.', 'Selamat! Kerja kerasmu kelihatan hasilnya.'],
  idle: ['Ayo mulai dari yang paling kecil dulu~', 'Satu tugas dulu, sisanya menyusul.', 'Minum air dulu, lalu lanjut ya!', 'Rubah menemanimu hari ini.', 'Pelan-pelan asal konsisten.', 'Kamu sudah jauh melangkah, lho.']
}

const PROMPTS = [
  'Hari ini kamu bangga sama apa?',
  'Apa satu hal kecil yang bikin kamu senang hari ini?',
  'Kata Jerman atau Inggris baru apa yang kamu ingat hari ini?',
  'Apa yang mau kamu coba lebih baik besok?',
  'Siapa yang ingin kamu ucapkan terima kasih hari ini?',
  'Apa yang bikin kamu semangat minggu ini?',
  'Kalau dirimu setahun lagi baca ini, mau bilang apa?'
]

export function foxLine(ctx: FoxContext): string {
  const pick = (xs: string[]) => xs[Math.abs(ctx.seed) % xs.length]
  if (ctx.page === 'catatan' && !ctx.event) return pick(PROMPTS)
  return pick(POOLS[ctx.event ?? 'idle']).replace('{pot}', ctx.potName ?? '')
}

export function greeting(hour: number): string {
  if (hour < 11) return 'Selamat pagi!'
  if (hour < 15) return 'Selamat siang!'
  if (hour < 18) return 'Selamat sore!'
  return 'Selamat malam!'
}
