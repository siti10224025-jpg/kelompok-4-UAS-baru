// Admin: kelola ruang konseling
const router = require('express').Router()
const bcrypt = require('bcryptjs')
const db = require('../../config/db')
const { wrap, bad, conflict, notFound } = require('../../utils/http')
const { kategoriUsia } = require('../../services/alokasiRuang')
const { SELECT_BOOKING, formatBooking } = require('../../services/format')
const { hhmm, valid, hariIni, hariKe, buatSlot } = require('../../utils/waktu')
const angka = (v) => (v === '' || v == null ? null : Number(v))

// ---------- Ruang konseling
const KATEGORI = ['anak', 'remaja', 'dewasa']
router.get('/', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.*, (SELECT COUNT(*) FROM booking b WHERE b.ruang_id = r.id AND b.tanggal >= CURDATE()
        AND b.status NOT IN ('ditolak','dibatalkan')) AS jadwalMendatang FROM ruang r ORDER BY FIELD(r.kategori_usia,'anak','remaja','dewasa'), r.id`)
  res.json(rows.map((r) => ({ id: r.id, nama: r.nama, kategori: r.kategori_usia, aktif: !!r.aktif, jadwalMendatang: r.jadwalMendatang })))
}))
router.post('/', wrap(async (req, res) => {
  const { nama, kategori } = req.body
  if (!nama?.trim() || !KATEGORI.includes(kategori)) throw bad('Nama dan kategori usia wajib diisi')
  await db.query('INSERT INTO ruang (nama, kategori_usia) VALUES (?,?)', [nama.trim(), kategori])
  res.status(201).json({ ok: true })
}))
router.put('/:id', wrap(async (req, res) => {
  const { nama, kategori, aktif } = req.body
  if (!nama?.trim() || !KATEGORI.includes(kategori)) throw bad('Nama dan kategori usia wajib diisi')
  await db.query('UPDATE ruang SET nama=?, kategori_usia=?, aktif=? WHERE id=?', [nama.trim(), kategori, aktif === false ? 0 : 1, req.params.id])
  res.json({ ok: true })
}))
router.delete('/:id', wrap(async (req, res) => {
  const [[{ n }]] = await db.query('SELECT COUNT(*) n FROM booking WHERE ruang_id = ?', [req.params.id])
  if (n > 0) throw conflict('Ruang ini punya riwayat pemesanan. Nonaktifkan saja.')
  await db.query('DELETE FROM ruang WHERE id = ?', [req.params.id])
  res.json({ ok: true })
}))

module.exports = router
