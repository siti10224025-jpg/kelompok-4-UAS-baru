// Admin: dashboard, daftar pemesanan, verifikasi pembayaran, peta ruang
const router = require('express').Router()
const bcrypt = require('bcryptjs')
const db = require('../../config/db')
const { wrap, bad, conflict, notFound } = require('../../utils/http')
const { kategoriUsia } = require('../../services/alokasiRuang')
const { SELECT_BOOKING, formatBooking } = require('../../services/format')
const { hhmm, valid, hariIni, hariKe, buatSlot } = require('../../utils/waktu')
const angka = (v) => (v === '' || v == null ? null : Number(v))

// ---------- Dashboard
router.get('/ringkasan', wrap(async (req, res) => {
  const [[r]] = await db.query(
    `SELECT COUNT(*) total,
            SUM(status='menunggu_verifikasi') menunggu,
            SUM(status='terkonfirmasi') terkonfirmasi,
            SUM(status='selesai') selesai,
            SUM(status='menunggu_pembayaran') belumBayar
       FROM booking`)
  const [[{ pasien }]] = await db.query('SELECT COUNT(*) pasien FROM pasien')
  const [[{ ruang }]] = await db.query('SELECT COUNT(*) ruang FROM ruang WHERE aktif = 1')
  res.json({ total: r.total, menunggu: Number(r.menunggu || 0), terkonfirmasi: Number(r.terkonfirmasi || 0), selesai: Number(r.selesai || 0), belumBayar: Number(r.belumBayar || 0), pasien, ruang })
}))

// ---------- Pemesanan: siapa yang memesan jadwal + verifikasi pembayaran
router.get('/booking', wrap(async (req, res) => {
  const { status } = req.query
  const [rows] = await db.query(`${SELECT_BOOKING} ${status ? 'WHERE b.status = ?' : ''} ORDER BY b.created_at DESC, b.id DESC`, status ? [status] : [])
  res.json(rows.map(formatBooking))
}))

// PUT /api/admin/booking/:id  { aksi: 'konfirmasi' | 'tolak' }
router.put('/booking/:id', wrap(async (req, res) => {
  const { aksi } = req.body
  const [[b]] = await db.query('SELECT * FROM booking WHERE id = ?', [req.params.id])
  if (!b) throw notFound('Pemesanan tidak ditemukan')
  if (b.status !== 'menunggu_verifikasi') throw conflict('Pemesanan ini tidak sedang menunggu verifikasi')
  if (aksi === 'konfirmasi') {
    await db.query(`UPDATE booking SET status='terkonfirmasi', verified_at=NOW() WHERE id=?`, [b.id])
  } else if (aksi === 'tolak') {
    await db.query(`UPDATE booking SET status='ditolak', verified_at=NOW() WHERE id=?`, [b.id])  // slot & ruang bebas lagi
  } else throw bad("aksi harus 'konfirmasi' atau 'tolak'")
  const [[baru]] = await db.query(`${SELECT_BOOKING} WHERE b.id = ?`, [b.id])
  res.json(formatBooking(baru))
}))

// ---------- Peta ruang: ruang x jam pada satu tanggal (bukti sinkronisasi jadwal <-> ruang)
router.get('/peta-ruang', wrap(async (req, res) => {
  const tanggal = valid(req.query.tanggal) ? req.query.tanggal : hariIni()
  const [ruang] = await db.query('SELECT * FROM ruang ORDER BY FIELD(kategori_usia,"anak","remaja","dewasa"), id')
  const [psikolog] = await db.query('SELECT jam_mulai, jam_selesai, hari_praktik FROM psikolog WHERE aktif = 1')
  const jam = new Set()
  psikolog.filter((p) => p.hari_praktik.split(',').map(Number).includes(hariKe(tanggal)))
    .forEach((p) => buatSlot(p.jam_mulai, p.jam_selesai).forEach((j) => jam.add(j)))
  const [rows] = await db.query(`${SELECT_BOOKING} WHERE b.tanggal = ? AND b.status NOT IN ('ditolak','dibatalkan')`, [tanggal])
  res.json({
    tanggal,
    jam: [...jam].sort(),
    ruang: ruang.map((r) => ({
      id: r.id, nama: r.nama, kategori: r.kategori_usia, aktif: !!r.aktif,
      terisi: rows.filter((b) => b.ruang_id === r.id).map(formatBooking),
    })),
  })
}))

module.exports = router
