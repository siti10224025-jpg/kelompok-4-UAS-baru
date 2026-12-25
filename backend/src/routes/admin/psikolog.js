// Admin: kelola psikolog & jadwal praktik
const router = require('express').Router()
const bcrypt = require('bcryptjs')
const db = require('../../config/db')
const { wrap, bad, conflict, notFound } = require('../../utils/http')
const { kategoriUsia } = require('../../services/alokasiRuang')
const { SELECT_BOOKING, formatBooking } = require('../../services/format')
const { hhmm, valid, hariIni, hariKe, buatSlot } = require('../../utils/waktu')
const angka = (v) => (v === '' || v == null ? null : Number(v))

// ---------- Psikolog & jadwal praktik
const KATEGORI = ['anak', 'remaja', 'dewasa']
const rapiPsikolog = (p) => ({ id: p.id, kategori: p.kategori, nama: p.nama, gelar: p.gelar, spesialisasi: p.spesialisasi, hariPraktik: p.hari_praktik.split(',').map(Number), jamMulai: hhmm(p.jam_mulai), jamSelesai: hhmm(p.jam_selesai), aktif: !!p.aktif, email: p.email })

router.get('/', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT ps.*, u.email FROM psikolog ps JOIN users u ON u.id = ps.user_id ORDER BY FIELD(ps.kategori,"anak","remaja","dewasa"), ps.nama')
  res.json(rows.map(rapiPsikolog))
}))

function cekPsikolog(b) {
  if (!b.nama?.trim()) throw bad('Nama wajib diisi')
  if (!KATEGORI.includes(b.kategori)) throw bad('Pilih kategori usia yang ditangani (anak / remaja / dewasa)')
  if (!Array.isArray(b.hariPraktik) || !b.hariPraktik.length) throw bad('Pilih minimal satu hari praktik')
  if (!/^\d{2}:\d{2}$/.test(b.jamMulai || '') || !/^\d{2}:\d{2}$/.test(b.jamSelesai || '') || b.jamMulai >= b.jamSelesai) throw bad('Jam praktik tidak valid')
}

router.post('/', wrap(async (req, res) => {
  cekPsikolog(req.body)
  const { nama, gelar, spesialisasi, email, hariPraktik, jamMulai, jamSelesai, kategori } = req.body
  if (!/^\S+@\S+\.\S+$/.test(email || '')) throw bad('Email tidak valid')
  const [d] = await db.query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()])
  if (d.length) throw conflict('Email sudah terdaftar')
  const [u] = await db.query('INSERT INTO users (email, password_hash, role) VALUES (?,?,?)', [email.toLowerCase(), bcrypt.hashSync('psikolog123', 10), 'psikolog'])
  await db.query('INSERT INTO psikolog (user_id, kategori, nama, gelar, spesialisasi, hari_praktik, jam_mulai, jam_selesai) VALUES (?,?,?,?,?,?,?,?)',
    [u.insertId, kategori, nama.trim(), gelar || null, spesialisasi || null, hariPraktik.join(','), jamMulai, jamSelesai])
  res.status(201).json({ ok: true, passwordAwal: 'psikolog123' })
}))

router.put('/:id', wrap(async (req, res) => {
  cekPsikolog(req.body)
  const { nama, gelar, spesialisasi, hariPraktik, jamMulai, jamSelesai, aktif, kategori } = req.body
  await db.query('UPDATE psikolog SET kategori=?, nama=?, gelar=?, spesialisasi=?, hari_praktik=?, jam_mulai=?, jam_selesai=?, aktif=? WHERE id=?',
    [kategori, nama.trim(), gelar || null, spesialisasi || null, hariPraktik.join(','), jamMulai, jamSelesai, aktif === false ? 0 : 1, req.params.id])
  res.json({ ok: true })
}))

router.delete('/:id', wrap(async (req, res) => {
  const [[p]] = await db.query('SELECT user_id FROM psikolog WHERE id = ?', [req.params.id])
  if (!p) throw notFound()
  const [[{ n }]] = await db.query('SELECT COUNT(*) n FROM booking WHERE psikolog_id = ?', [req.params.id])
  if (n > 0) throw conflict('Psikolog ini punya riwayat pemesanan. Nonaktifkan saja, jangan dihapus.')
  await db.query('DELETE FROM users WHERE id = ?', [p.user_id])
  res.json({ ok: true })
}))

module.exports = router
