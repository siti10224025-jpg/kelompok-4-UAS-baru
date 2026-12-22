export const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID')
export const rupiahTitik = (n) => 'Rp. ' + Number(n).toLocaleString('id-ID')

export const toast = (teks) => {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = teks
  document.body.append(t); setTimeout(() => t.remove(), 2600)
}

// cegah XSS: selalu bungkus teks dari pengguna dengan esc() sebelum dimasukkan ke innerHTML
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

export const tglLabel = (iso) => {           // '2026-12-16' -> 'Rabu, 16 Desember 2026'
  const [y, m, d] = iso.split('-').map(Number)
  return `${HARI[new Date(y, m - 1, d).getDay()]}, ${d} ${BULAN[m - 1]} ${y}`
}
export const durasiLabel = (m) => (m % 60 === 0 ? `${m / 60} jam` : m > 60 ? `${Math.floor(m / 60)} jam ${m % 60} menit` : `${m} menit`)
export const KET_WARNA = { NORMAL: '#14673a', RINGAN: '#4a7a1a', SEDANG: '#a06a00', BERAT: '#b4400d', 'SANGAT BERAT': '#9b1c1c' }
export const jamLabel = (a, b) => `${a.replace(':', '.')} - ${b.replace(':', '.')} WIB`
export const isoLokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Aturan kategori usia (harus sama dengan backend/src/services/alokasiRuang.js)
export const kategoriUsia = (u) => (u <= 10 ? 'anak' : u <= 27 ? 'remaja' : 'dewasa')
export const KATEGORI = { anak: 'Anak-anak (0-10 th)', remaja: 'Remaja (11-27 th)', dewasa: 'Dewasa (28 th ke atas)' }

export const STATUS = {
  menunggu_pembayaran: ['Menunggu pembayaran', ''],
  menunggu_verifikasi: ['Menunggu verifikasi', ''],
  terkonfirmasi: ['Terkonfirmasi', 'ok'],
  selesai: ['Selesai', 'ok'],
  ditolak: ['Ditolak', 'tolak'],
  dibatalkan: ['Dibatalkan', 'tolak'],
}
export const badge = (status) => `<span class="badge ${STATUS[status][1]}">${STATUS[status][0]}</span>`
