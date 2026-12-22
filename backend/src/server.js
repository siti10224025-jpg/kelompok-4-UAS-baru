require('dotenv').config()
const app = require('./app')
const db = require('./config/db')

const PORT = process.env.PORT || 3000

db.query('SELECT 1')
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server jalan: http://localhost:${PORT}`)
      console.log('Buka alamat di atas di browser (frontend ikut disajikan).')
    })
  })
  .catch((e) => {
    console.error('Tidak bisa terhubung ke MySQL:', e.message)
    console.error('Pastikan MySQL (Docker) sudah menyala: jalankan 1-nyalakan-mysql.bat di folder konseling-mysql-docker, tunggu sekitar 30 detik, lalu coba lagi.')
    process.exit(1)
  })
