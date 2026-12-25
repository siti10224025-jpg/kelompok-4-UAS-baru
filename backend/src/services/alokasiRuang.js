// FITUR INTI: ruang konseling ditentukan otomatis dari usia pasien + ketersediaan ruang.
//   Anak-anak : 0 - 11 tahun
//   Remaja    : 12 - 27 tahun
//   Dewasa    : 28 tahun ke atas
// Psikolog juga otomatis: tiap kategori usia ditangani psikolog dengan kategori yang sama.
const kategoriUsia = (usia) => (usia <= 11 ? 'anak' : usia <= 27 ? 'remaja' : 'dewasa')

const SIBUK = `status NOT IN ('ditolak','dibatalkan')`

// Cari 1 ruang aktif di kategori itu yang BELUM dipakai pada rentang waktu tsb (tumpang-tindih dihitung bentrok).
// Baris ruang dikunci (FOR UPDATE) supaya dua pemesanan bersamaan tidak mendapat ruang yang sama.
async function cariRuang(conn, kategori, tanggal, jamMulai, jamSelesai) {
  const [rows] = await conn.query(
    `SELECT r.* FROM ruang r
      WHERE r.aktif = 1 AND r.kategori_usia = ?
        AND r.id NOT IN (SELECT ruang_id FROM booking
                          WHERE tanggal = ? AND jam_mulai < ? AND jam_selesai > ? AND ${SIBUK})
      ORDER BY r.id LIMIT 1 FOR UPDATE`,
    [kategori, tanggal, `${jamSelesai}:00`, `${jamMulai}:00`],
  )
  return rows[0] || null
}

// psikolog kategori itu yang aktif, praktik pada hari/jam tsb, dan tidak punya sesi yang tumpang-tindih
async function cariPsikolog(conn, kategori, tanggal, jamMulai, jamSelesai, hari) {
  const [kandidat] = await conn.query(
    'SELECT * FROM psikolog WHERE aktif = 1 AND kategori = ? ORDER BY id FOR UPDATE', [kategori])
  for (const p of kandidat) {
    if (!p.hari_praktik.split(',').map(Number).includes(hari)) continue
    if (String(p.jam_mulai).slice(0, 5) > jamMulai || String(p.jam_selesai).slice(0, 5) < jamSelesai) continue
    const [[{ n }]] = await conn.query(
      `SELECT COUNT(*) n FROM booking WHERE psikolog_id = ? AND tanggal = ? AND jam_mulai < ? AND jam_selesai > ? AND ${SIBUK}`,
      [p.id, tanggal, `${jamSelesai}:00`, `${jamMulai}:00`])
    if (!n) return p
  }
  return null
}

module.exports = { kategoriUsia, cariRuang, cariPsikolog }
