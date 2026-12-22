const path = require('path')
const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', require('./routes/auth'))
app.use('/api/pasien', require('./routes/pasien'))
app.use('/api/jadwal', require('./routes/jadwal'))
app.use('/api/booking', require('./routes/pembayaran'))   // /:id/bukti
app.use('/api/booking', require('./routes/booking'))
app.use('/api/admin', require('./routes/admin'))
app.use('/api/psikolog', require('./routes/psikolog'))

// foto bukti transfer + frontend
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))
app.use(express.static(path.join(__dirname, '../../frontend')))

app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }))

// penangkap error terpusat
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Ukuran file maksimal 5MB' })
  if (err.status) return res.status(err.status).json({ message: err.message })
  console.error(err)
  res.status(500).json({ message: 'Terjadi kesalahan di server' })
})

module.exports = app
