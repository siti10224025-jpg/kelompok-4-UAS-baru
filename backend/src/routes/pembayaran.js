// Pembayaran: upload bukti transfer (dipasang di prefix /api/booking, jadi alamatnya POST /api/booking/:id/bukti)
const router = require('express').Router()
const db = require('../config/db')
const { wrap, bad, conflict } = require('../utils/http')
const { auth, role } = require('../middleware/auth')
const upload = require('../middleware/upload')
const { SELECT_BOOKING, formatBooking } = require('../services/format')
const { bookingMilik } = require('../services/bookingMilik')

router.use(auth, role('pasien'))

// multipart: bukti=file, metode=BCA  ->  status jadi "menunggu_verifikasi" (menunggu dicek admin)
router.post('/:id/bukti', wrap(async (req, res, next) => {
  const b = await bookingMilik(req.params.id, req.user.id)
  if (b.status !== 'menunggu_pembayaran') throw conflict('Pemesanan ini tidak menunggu pembayaran')
  next()
}), upload.single('bukti'), wrap(async (req, res) => {
  if (!req.file) throw bad('Pilih file bukti transfer dulu')
  await db.query(`UPDATE booking SET bukti_path = ?, metode = ?, status = 'menunggu_verifikasi' WHERE id = ?`,
    [req.file.filename, (req.body.metode || 'BCA').slice(0, 30), req.params.id])
  const [[b]] = await db.query(`${SELECT_BOOKING} WHERE b.id = ?`, [req.params.id])
  res.json(formatBooking(b))
}))

module.exports = router
