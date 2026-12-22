const router = require('express').Router()
const db = require('../config/db')
const { wrap, bad } = require('../utils/http')
const { auth, role } = require('../middleware/auth')
const { kategoriUsia } = require('../services/alokasiRuang')
const { hariIni, jamSekarang, hariKe, valid, hhmm, keMenit, tambahMenit, DURASI, buatSlot, tumpangTindih } = require('../utils/waktu')

router.use(auth, role('pasien'))

// GET /api/jadwal?tanggal=2026-12-20&durasi=60
// Pasien TIDAK memilih psikolog: psikolog & ruang otomatis sesuai kategori usia.
// Setiap jam mulai (grid 30 menit) ditandai tersedia kalau seluruh durasinya muat di jam praktik,
// psikolog kategori itu kosong, dan ada ruang kosong (tumpang-tindih dihitung bentrok).
router.get('/', wrap(async (req, res) => {
  const { tanggal } = req.query
  const durasi = Number(req.query.durasi || 30)
  if (!valid(tanggal)) throw bad('Tanggal tidak valid')
  if (!DURASI.includes(durasi)) throw bad('Durasi harus 30, 60, atau 90 menit')

  const [[pasien]] = await db.query('SELECT usia FROM pasien WHERE user_id = ?', [req.user.id])
  if (pasien?.usia == null) throw bad('Lengkapi data diri dulu')
  const kategori = kategoriUsia(pasien.usia)

  const [[layanan]] = await db.query('SELECT * FROM layanan ORDER BY id LIMIT 1')
  const [psikolog] = await db.query('SELECT * FROM psikolog WHERE aktif = 1 AND kategori = ? ORDER BY id', [kategori])
  const [ruang] = await db.query('SELECT * FROM ruang WHERE aktif = 1 AND kategori_usia = ? ORDER BY id', [kategori])
  const [dipakai] = await db.query(
    `SELECT psikolog_id, ruang_id, jam_mulai, jam_selesai FROM booking
      WHERE tanggal = ? AND status NOT IN ('ditolak','dibatalkan')`, [tanggal])

  const lampau = tanggal < hariIni()
  const hariIniIni = tanggal === hariIni()
  const hari = hariKe(tanggal)
  const bentrok = (rows, selesai, mulai) => rows.some((b) => tumpangTindih(b.jam_mulai, b.jam_selesai, mulai, selesai))

  const hasil = psikolog
    .filter((p) => p.hari_praktik.split(',').map(Number).includes(hari))
    .map((p) => {
      const milikPsi = dipakai.filter((b) => b.psikolog_id === p.id)
      const batas = keMenit(hhmm(p.jam_selesai))
      return {
        psikologId: p.id,
        nama: p.gelar ? `${p.nama}, ${p.gelar}` : p.nama,
        spesialisasi: p.spesialisasi,
        slot: buatSlot(p.jam_mulai, p.jam_selesai).map((jam) => {
          const selesai = tambahMenit(jam, durasi)
          const ruangKosong = ruang.find((r) => !bentrok(dipakai.filter((b) => b.ruang_id === r.id), selesai, jam))
          let alasan = null
          if (lampau || (hariIniIni && jam <= jamSekarang())) alasan = 'lewat'
          else if (keMenit(jam) + durasi > batas) alasan = 'melewati_jam_praktik'
          else if (bentrok(milikPsi, selesai, jam)) alasan = 'terisi'
          else if (!ruangKosong) alasan = 'ruang_penuh'
          return { jamMulai: jam, jamSelesai: selesai, tersedia: !alasan, alasan, ruang: alasan ? null : ruangKosong.nama }
        }),
      }
    })

  res.json({
    tanggal, kategori, durasi,
    layanan: { nama: layanan.nama, hargaPer30Menit: layanan.harga },
    harga: (durasi / 30) * layanan.harga,
    psikolog: hasil,
  })
}))

module.exports = router
