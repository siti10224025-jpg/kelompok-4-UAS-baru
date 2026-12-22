// Semua route /api/admin/* (hanya untuk peran admin). Tiap fitur di file sendiri supaya mudah dibagi per orang.
const router = require('express').Router()
const { auth, role } = require('../../middleware/auth')

router.use(auth, role('admin'))
router.use('/', require('./pemesanan'))   // /ringkasan, /booking, /peta-ruang
router.use('/pasien', require('./pasien'))
router.use('/psikolog', require('./psikolog'))
router.use('/ruang', require('./ruang'))

module.exports = router
