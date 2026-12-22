const router = require('express').Router()
const bcrypt = require('bcryptjs')
const db = require('../config/db')
const { wrap, bad, HttpError } = require('../utils/http')
const { auth, buatToken } = require('../middleware/auth')

// POST /api/auth/register  -> akun pasien baru
router.post('/register', wrap(async (req, res) => {
  const { nama, email, password } = req.body
  const wa = String(req.body.wa || '').replace(/[\s\-+]/g, '')   // 0812-345 / +62812 -> hanya angka
  if (!nama?.trim() || !email?.trim() || !password) throw bad('Nama, email, dan password wajib diisi')
  if (!/^\S+@\S+\.\S+$/.test(email)) throw bad('Format email tidak valid')
  if (!/^\d{9,15}$/.test(wa)) throw bad('No WhatsApp harus 9-15 angka (dipakai untuk menerima invoice)')
  if (password.length < 6) throw bad('Password minimal 6 karakter')

  const [dupe] = await db.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()])
  if (dupe.length) throw new HttpError(409, 'Email sudah terdaftar')

  const [u] = await db.query('INSERT INTO users (email, password_hash, role) VALUES (?,?,?)',
    [email.trim().toLowerCase(), bcrypt.hashSync(password, 10), 'pasien'])
  await db.query('INSERT INTO pasien (user_id, nama, wa) VALUES (?,?,?)', [u.insertId, nama.trim(), wa])

  res.status(201).json({ token: buatToken({ id: u.insertId, role: 'pasien' }), role: 'pasien', profilLengkap: false })
}))

// POST /api/auth/login  -> pasien, admin, atau psikolog (peran ikut dari akun)
router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [(email || '').trim().toLowerCase()])
  const u = rows[0]
  if (!u || !bcrypt.compareSync(password || '', u.password_hash)) throw new HttpError(401, 'Email atau password salah')

  let profilLengkap = true
  if (u.role === 'pasien') {
    const [[p]] = await db.query('SELECT usia FROM pasien WHERE user_id = ?', [u.id])
    profilLengkap = p?.usia != null
  }
  res.json({ token: buatToken(u), role: u.role, profilLengkap })
}))

router.get('/me', auth, wrap(async (req, res) => {
  const [[u]] = await db.query('SELECT id, email, role FROM users WHERE id = ?', [req.user.id])
  res.json(u)
}))

module.exports = router
