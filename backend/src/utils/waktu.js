const pad = (n) => String(n).padStart(2, '0')

function hariIni() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const jamSekarang = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}` }

// '2026-12-16' -> 0..6 (0 = Minggu)
function hariKe(tanggal) {
  const [y, m, d] = tanggal.split('-').map(Number)
  return new Date(y, m - 1, d).getDay()
}
const valid = (tanggal) => /^\d{4}-\d{2}-\d{2}$/.test(tanggal || '') && !Number.isNaN(Date.parse(tanggal))

const hhmm = (t) => String(t).slice(0, 5)

// jam <-> menit sejak 00:00 ('09:30' -> 570)
const keMenit = (jam) => Number(jam.slice(0, 2)) * 60 + Number(jam.slice(3, 5))
const dariMenit = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`
const tambahMenit = (jam, n) => dariMenit(keMenit(jam) + n)

// DURASI yang boleh dipilih pasien (menit). Tarif dihitung per 30 menit.
const DURASI = [30, 60, 90]
const GRID = 30

// slot awal tiap 30 menit: ('08:00','10:00') -> ['08:00','08:30','09:00','09:30']
function buatSlot(mulai, selesai) {
  const out = []
  for (let m = keMenit(hhmm(mulai)); m + GRID <= keMenit(hhmm(selesai)); m += GRID) out.push(dariMenit(m))
  return out
}

// dua rentang waktu bertabrakan kalau saling tumpang-tindih (ujung bertemu = tidak bentrok)
const tumpangTindih = (m1, s1, m2, s2) => keMenit(hhmm(m1)) < keMenit(hhmm(s2)) && keMenit(hhmm(s1)) > keMenit(hhmm(m2))

module.exports = { hariIni, jamSekarang, hariKe, valid, hhmm, keMenit, dariMenit, tambahMenit, DURASI, GRID, buatSlot, tumpangTindih }
