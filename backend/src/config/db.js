const mysql = require('mysql2/promise')
require('dotenv').config()

module.exports = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'konseling',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // DATE/TIME dikembalikan sebagai teks, bukan objek Date
})
