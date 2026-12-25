const router = require('express').Router()
const db = require('../config/db')
const { wrap, bad, conflict, notFound } = require('../utils/http')
const { auth, role } = require('../middleware/auth')
const { SELECT_BOOKING, formatBooking } = require('../services/format')
const { ambilHasil, cekHasil } = require('../services/hasil')
const { hariIni, jamSekarang } = require('../utils/waktu')

router.use(auth, role('psikolog'))

router.get('/profil', wrap(async (req, res) => {
  const [[p]] = await db.query('SELECT ps.nama, ps.gelar, ps.spesialisasi, ps.kategori, u.email FROM psikolog ps JOIN users u ON u.id = ps.user_id WHERE ps.user_id = ?', [req.user.id])
  res.json(p)
}))
router.put('/profil', wrap(async (req, res) => {
  const { nama, gelar, spesialisasi } = req.body
  if (!nama?.trim()) throw bad('Nama wajib diisi')
  await db.query('UPDATE psikolog SET nama=?, gelar=?, spesialisasi=? WHERE user_id=?', [nama.trim(), gelar || null, spesialisasi || null, req.user.id])
  res.json({ ok: true })
}))

// GET /api/psikolog/jadwal -> pasien yang sudah lolos validasi sistem & akan ditangani psikolog yang login.
// Status: terkonfirmasi (sudah diverifikasi admin) dan menunggu_verifikasi (bukti bayar sedang dicek admin).
router.get('/jadwal', wrap(async (req, res) => {
  const [rows] = await db.query(
    `${SELECT_BOOKING} JOIN psikolog me ON me.id = b.psikolog_id
      WHERE me.user_id = ? AND b.status IN ('terkonfirmasi','menunggu_verifikasi')
        AND (b.tanggal >= CURDATE() OR b.status = 'terkonfirmasi')
      ORDER BY b.tanggal, b.jam_mulai`, [req.user.id])
  res.json(rows.map(formatBooking))
}))

// GET /api/psikolog/riwayat -> sesi yang sudah ditandai selesai (beserta ada/tidaknya hasil)
router.get('/riwayat', wrap(async (req, res) => {
  const [rows] = await db.query(
    `${SELECT_BOOKING} JOIN psikolog me ON me.id = b.psikolog_id
      WHERE me.user_id = ? AND b.status = 'selesai' ORDER BY b.tanggal DESC, b.jam_mulai DESC`, [req.user.id])
  res.json(rows.map(formatBooking))
}))

// booking milik psikolog yang login (404 bila bukan miliknya)
async function bookingSaya(id, userId) {
  const [rows] = await db.query(
    `${SELECT_BOOKING} JOIN psikolog me ON me.id = b.psikolog_id WHERE b.id = ? AND me.user_id = ?`, [id, userId])
  if (!rows[0]) throw notFound('Pemesanan tidak ditemukan')
  return rows[0]
}

// GET /api/psikolog/booking/:id -> detail + hasil (jika sudah ada)
router.get('/booking/:id', wrap(async (req, res) => {
  const b = formatBooking(await bookingSaya(req.params.id, req.user.id))
  res.json({ ...b, hasil: await ambilHasil(b.id) })
}))

// PUT /api/psikolog/booking/:id/hasil -> tandai sesi SELESAI + simpan Hasil Pemeriksaan (bisa diedit lagi setelahnya)
router.put('/booking/:id/hasil', wrap(async (req, res) => {
  const row = await bookingSaya(req.params.id, req.user.id)
  if (!['terkonfirmasi', 'selesai'].includes(row.status)) throw conflict('Hasil hanya bisa diisi untuk sesi yang sudah terkonfirmasi admin')
  const mulai = row.tanggal + ' ' + String(row.jam_mulai).slice(0, 5)
  if (row.tanggal > hariIni() || (row.tanggal === hariIni() && String(row.jam_mulai).slice(0, 5) > jamSekarang())) {
    throw conflict(`Sesi belum dimulai (${mulai}). Hasil diisi setelah sesi berlangsung.`)
  }
  const h = cekHasil(req.body)
  await db.query(
    `INSERT INTO hasil_pemeriksaan (booking_id, judul, depresi_skor, depresi_ket, kecemasan_skor, kecemasan_ket, stres_skor, stres_ket, total_skor, total_ket, kesimpulan)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE judul=VALUES(judul), depresi_skor=VALUES(depresi_skor), depresi_ket=VALUES(depresi_ket),
       kecemasan_skor=VALUES(kecemasan_skor), kecemasan_ket=VALUES(kecemasan_ket), stres_skor=VALUES(stres_skor), stres_ket=VALUES(stres_ket),
       total_skor=VALUES(total_skor), total_ket=VALUES(total_ket), kesimpulan=VALUES(kesimpulan)`,
    [row.id, h.judul, h.depresi_skor, h.depresi_ket, h.kecemasan_skor, h.kecemasan_ket, h.stres_skor, h.stres_ket, h.total_skor, h.total_ket, h.kesimpulan])
  await db.query(`UPDATE booking SET status = 'selesai' WHERE id = ?`, [row.id])
  const b = formatBooking(await bookingSaya(row.id, req.user.id))
  res.json({ ...b, hasil: await ambilHasil(row.id) })
}))

module.exports = router
