const { hhmm } = require('../utils/waktu')

// Query dasar booking lengkap dengan data pasien, psikolog, ruang, layanan
const SELECT_BOOKING = `
  SELECT b.*, p.nama AS pasien_nama, p.usia, p.ttl, p.wa, p.nik, p.alamat,
         p.kota, ps.nama AS psikolog_nama, ps.gelar, ps.kategori AS psikolog_kategori, r.nama AS ruang_nama, r.kategori_usia, l.nama AS layanan_nama, l.harga AS harga_satuan
    FROM booking b
    JOIN pasien p ON p.id = b.pasien_id
    JOIN psikolog ps ON ps.id = b.psikolog_id
    JOIN ruang r ON r.id = b.ruang_id
    JOIN layanan l ON l.id = b.layanan_id`

function formatBooking(b) {
  return {
    id: b.id,
    nomor: b.created_at.slice(0, 4) + String(b.id).padStart(6, '0'),
    tanggal: b.tanggal,
    jamMulai: hhmm(b.jam_mulai),
    jamSelesai: hhmm(b.jam_selesai),
    durasi: b.durasi_menit,
    keluhan: b.keluhan,
    hargaSatuan: b.harga_satuan,
    harga: b.harga,
    status: b.status,
    metode: b.metode,
    buktiUrl: b.bukti_path ? `/uploads/bukti-transfer/${b.bukti_path}` : null,
    dibuat: b.created_at,
    psikolog: b.gelar ? `${b.psikolog_nama}, ${b.gelar}` : b.psikolog_nama,
    ruang: b.ruang_nama,
    kategoriUsia: b.kategori_usia,
    layanan: b.layanan_nama,
    pasien: { id: b.pasien_id, nama: b.pasien_nama, usia: b.usia, ttl: b.ttl, wa: b.wa, nik: b.nik, alamat: b.alamat, kota: b.kota },
  }
}

module.exports = { SELECT_BOOKING, formatBooking }
