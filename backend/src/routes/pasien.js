const router = require('express').Router()
const db = require('../config/db')
const { wrap, bad } = require('../utils/http')
const { auth, role } = require('../middleware/auth')
const { kategoriUsia } = require('../services/alokasiRuang')

router.use(auth, role('pasien'))

router.get('/saya', wrap(async (req, res) => {
  const [[p]] = await db.query(
    `SELECT p.nama, p.usia, p.ttl, p.wa, p.nik, p.alamat, p.kota, u.email
       FROM pasien p JOIN users u ON u.id = p.user_id WHERE p.user_id = ?`, [req.user.id])
  res.json({ ...p, kategori: p.usia != null ? kategoriUsia(p.usia) : null })
}))

// PUT /api/pasien/saya  -> layar "Lengkapi Data Diri"
router.put('/saya', wrap(async (req, res) => {
  const { nama, usia, ttl, wa, nik, alamat } = req.body
  const kota = String(req.body.kota || '').trim().slice(0, 80) || null
  const u = Number(usia)
  if (!nama?.trim() || !ttl?.trim() || !alamat?.trim() || usia === '' || usia == null) throw bad('Mohon lengkapi semua data')
  if (!Number.isInteger(u) || u < 0 || u > 120) throw bad('Usia tidak valid (isi 0 untuk bayi di bawah 1 tahun)')
  if (!/^\d{9,15}$/.test(wa || '')) throw bad('No WhatsApp harus 9-15 angka')
  if (!/^\d{16}$/.test(nik || '')) throw bad('NIK harus 16 digit')

  await db.query('UPDATE pasien SET nama=?, usia=?, ttl=?, wa=?, nik=?, alamat=?, kota=? WHERE user_id=?',
    [nama.trim(), u, ttl.trim(), wa, nik, alamat.trim(), kota, req.user.id])
  res.json({ ok: true, kategori: kategoriUsia(u) })
}))

module.exports = router
