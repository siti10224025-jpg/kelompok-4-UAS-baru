const db = require('../config/db')
const { notFound } = require('../utils/http')
const { SELECT_BOOKING } = require('./format')

// ambil booking milik pasien yang login (404 kalau bukan miliknya)
async function bookingMilik(id, userId) {
  const [rows] = await db.query(`${SELECT_BOOKING} JOIN users u ON u.id = p.user_id WHERE b.id = ? AND u.id = ?`, [id, userId])
  if (!rows[0]) throw notFound('Pemesanan tidak ditemukan')
  return rows[0]
}

module.exports = { bookingMilik }
