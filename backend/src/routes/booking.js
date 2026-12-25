const router = require('express').Router()
const db = require('../config/db')
const { wrap, bad, conflict, notFound, HttpError } = require('../utils/http')
const { auth, role } = require('../middleware/auth')
const { kategoriUsia, cariRuang, cariPsikolog } = require('../services/alokasiRuang')
const { SELECT_BOOKING, formatBooking } = require('../services/format')
const { bookingMilik } = require('../services/bookingMilik')
const { ambilHasil } = require('../services/hasil')
const { hariIni, jamSekarang, hariKe, valid, tambahMenit, DURASI } = require('../utils/waktu')

router.use(auth, role('pasien'))

async function pasienSaya(userId) {
  const [[p]] = await db.query('SELECT * FROM pasien WHERE user_id = ?', [userId])
  return p
}

// POST /api/booking  { tanggal, jamMulai, durasi (30|60|90), keluhan }
// VALIDASI SISTEM: jadwal valid -> psikolog sesuai kategori usia dipilih otomatis -> ruang otomatis -> cek bentrok
// (tumpang-tindih) psikolog & ruang di dalam transaksi -> simpan. Harga = durasi/30 x tarif per 30 menit.
router.post('/', wrap(async (req, res) => {
  const { tanggal, jamMulai } = req.body
  const durasi = Number(req.body.durasi || 30)
  const keluhan = String(req.body.keluhan || '').trim().slice(0, 500) || null
  if (!valid(tanggal) || !/^\d{2}:(00|30)$/.test(jamMulai || '')) throw bad('Tanggal / jam tidak valid (jam mulai kelipatan 30 menit)')
  if (!DURASI.includes(durasi)) throw bad('Durasi harus 30, 60, atau 90 menit')
  if (tanggal < hariIni() || (tanggal === hariIni() && jamMulai <= jamSekarang())) throw bad('Jadwal sudah lewat')

  const pasien = await pasienSaya(req.user.id)
  if (pasien.usia == null) throw bad('Lengkapi data diri dulu')

  const [[layanan]] = await db.query('SELECT * FROM layanan ORDER BY id LIMIT 1')
  const kategori = kategoriUsia(pasien.usia)
  const jamSelesai = tambahMenit(jamMulai, durasi)
  if (jamSelesai <= jamMulai) throw bad('Sesi tidak boleh melewati tengah malam')

  const conn = await db.getConnection()
  try {
    await conn.beginTransaction()
    const psikolog = await cariPsikolog(conn, kategori, tanggal, jamMulai, jamSelesai, hariKe(tanggal))
    if (!psikolog) throw conflict('Psikolog belum tersedia pada jam itu (di luar jam praktik atau sudah terisi). Pilih jam / durasi lain.')
    const ruang = await cariRuang(conn, kategori, tanggal, jamMulai, jamSelesai)
    if (!ruang) throw conflict(`Semua ruang ${kategori} sudah terpakai pada jam itu. Pilih jam lain.`)
    const [r] = await conn.query(
      `INSERT INTO booking (pasien_id, psikolog_id, ruang_id, layanan_id, tanggal, jam_mulai, jam_selesai, durasi_menit, keluhan, harga)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [pasien.id, psikolog.id, ruang.id, layanan.id, tanggal, jamMulai, jamSelesai, durasi, keluhan, (durasi / 30) * layanan.harga])
    await conn.commit()
    const [[bk]] = await db.query(`${SELECT_BOOKING} WHERE b.id = ?`, [r.insertId])
    res.status(201).json(formatBooking(bk))
  } catch (e) {
    await conn.rollback()
    // indeks UNIQUE di database menangkap pemesanan ganda yang bersamaan
    if (e.code === 'ER_DUP_ENTRY') throw conflict('Jadwal ini baru saja dipesan orang lain. Pilih jam lain.')
    throw e
  } finally {
    conn.release()
  }
}))

// GET /api/booking/saya  -> riwayat pemesanan (menu Kelola Pemesanan)
router.get('/saya', wrap(async (req, res) => {
  const [rows] = await db.query(
    `${SELECT_BOOKING} JOIN users u ON u.id = p.user_id WHERE u.id = ? ORDER BY b.created_at DESC, b.id DESC`, [req.user.id])
  res.json(rows.map(formatBooking))
}))

router.get('/:id', wrap(async (req, res) => {
  const b = formatBooking(await bookingMilik(req.params.id, req.user.id))
  // hasil pemeriksaan hanya ikut dikirim ke pasien pemilik booking, dan hanya setelah sesi selesai
  res.json({ ...b, hasil: b.status === 'selesai' ? await ambilHasil(b.id) : null })
}))

// DELETE /api/booking/:id -> batalkan (hanya sebelum bayar), slot bebas lagi
router.delete('/:id', wrap(async (req, res) => {
  const b = await bookingMilik(req.params.id, req.user.id)
  if (b.status !== 'menunggu_pembayaran') throw new HttpError(409, 'Hanya pemesanan yang belum dibayar yang bisa dibatalkan')
  await db.query(`UPDATE booking SET status = 'dibatalkan' WHERE id = ?`, [b.id])
  res.json({ ok: true })
}))

module.exports = router
