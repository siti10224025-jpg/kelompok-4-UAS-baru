// Hasil Pemeriksaan Psikologis (diisi psikolog setelah sesi). Isi klinis hanya boleh dibaca pasien pemilik & psikolognya.
const db = require('../config/db')
const { bad } = require('../utils/http')

const KET = ['NORMAL', 'RINGAN', 'SEDANG', 'BERAT', 'SANGAT BERAT']
const ASPEK = ['depresi', 'kecemasan', 'stres', 'total']

function formatHasil(h) {
  if (!h) return null
  const skor = (k) => (h[`${k}_skor`] == null ? null : { skor: h[`${k}_skor`], ket: h[`${k}_ket`] })
  return {
    judul: h.judul, depresi: skor('depresi'), kecemasan: skor('kecemasan'), stres: skor('stres'), total: skor('total'),
    kesimpulan: h.kesimpulan, diperbarui: h.updated_at,
  }
}

async function ambilHasil(bookingId) {
  const [[h]] = await db.query('SELECT * FROM hasil_pemeriksaan WHERE booking_id = ?', [bookingId])
  return formatHasil(h)
}

// validasi isian psikolog -> nilai siap simpan
function cekHasil(b) {
  const out = { judul: (b.judul || '').trim().slice(0, 120) || null, kesimpulan: (b.kesimpulan || '').trim() || null }
  for (const k of ASPEK) {
    const d = b[k] || {}
    const kosong = (d.skor === '' || d.skor == null) && !d.ket
    if (kosong) { out[`${k}_skor`] = null; out[`${k}_ket`] = null; continue }
    const skor = Number(d.skor)
    const ket = String(d.ket || '').toUpperCase()
    if (!Number.isInteger(skor) || skor < 0 || skor > 999) throw bad(`Skor ${k} harus angka bulat 0-999`)
    if (!KET.includes(ket)) throw bad(`Keterangan ${k} tidak valid`)
    out[`${k}_skor`] = skor; out[`${k}_ket`] = ket
  }
  if (out.depresi_skor == null && out.kecemasan_skor == null && out.stres_skor == null && out.total_skor == null) {
    throw bad('Isi minimal satu skor pemeriksaan')
  }
  return out
}

module.exports = { KET, formatHasil, ambilHasil, cekHasil }
