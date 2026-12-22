// Admin: melihat data pasien (hanya baca).
// Data pasien diisi dan diubah oleh pasien sendiri lewat halaman "Lengkapi Data"; admin tidak mengisi atau mengubahnya.
const router = require('express').Router()
const db = require('../../config/db')
const { wrap } = require('../../utils/http')
const { kategoriUsia } = require('../../services/alokasiRuang')

router.get('/', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.id, p.nama, p.usia, p.ttl, p.wa, p.nik, p.alamat, u.email,
            (SELECT COUNT(*) FROM booking b WHERE b.pasien_id = p.id) AS jumlahBooking
       FROM pasien p JOIN users u ON u.id = p.user_id ORDER BY p.id DESC`)
  res.json(rows.map((p) => ({ ...p, kategori: p.usia != null ? kategoriUsia(p.usia) : null })))
}))

module.exports = router
