-- ============================================================
-- Database Konseling Psikologi (MySQL / MariaDB)
-- Dijalankan OTOMATIS oleh Docker saat MySQL pertama kali dinyalakan
-- (bisa juga di-import manual lewat phpMyAdmin > Import)
-- Akun bawaan:
--   admin    admin@konseling.id   / admin123
--   psikolog budi@konseling.id    / psikolog123   (kategori ANAK)
--   psikolog diana@konseling.id   / psikolog123   (kategori REMAJA)
--   psikolog dewi@konseling.id    / psikolog123   (kategori DEWASA)
-- ============================================================

CREATE DATABASE IF NOT EXISTS `konseling` CHARACTER SET utf8mb4;
USE `konseling`;

-- Skema database Konseling Psikologi (MySQL / MariaDB)
-- Dibuat otomatis oleh: npm run db:init   (atau import manual lewat phpMyAdmin ke database kosong)

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('pasien','admin','psikolog') NOT NULL DEFAULT 'pasien',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Data diri pasien (layar "Lengkapi Data Diri"). usia NULL = belum dilengkapi (usia 0 = bayi < 1 tahun).
CREATE TABLE IF NOT EXISTS pasien (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  nama VARCHAR(120) NOT NULL,
  usia INT NULL,
  ttl VARCHAR(120) NULL,
  wa VARCHAR(20) NULL,
  nik VARCHAR(16) NULL,
  alamat TEXT NULL,
  kota VARCHAR(80) NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Satu psikolog menangani satu kategori usia (anak / remaja / dewasa). Pasien tidak memilih psikolog: otomatis sesuai usia.
CREATE TABLE IF NOT EXISTS psikolog (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  kategori ENUM('anak','remaja','dewasa') NOT NULL,
  nama VARCHAR(120) NOT NULL,
  gelar VARCHAR(50) NULL,
  spesialisasi VARCHAR(120) NULL,
  hari_praktik VARCHAR(20) NOT NULL DEFAULT '1,2,3,4,5,6',  -- 0=Minggu ... 6=Sabtu
  jam_mulai TIME NOT NULL DEFAULT '08:00:00',
  jam_selesai TIME NOT NULL DEFAULT '15:00:00',
  aktif TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- harga = tarif PER 30 MENIT (total booking = durasi/30 x harga)
CREATE TABLE IF NOT EXISTS layanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(120) NOT NULL,
  harga INT NOT NULL
) ENGINE=InnoDB;

-- Ruang konseling per kategori usia: anak (0-11 th), remaja (12-27 th), dewasa (>= 28 th)
CREATE TABLE IF NOT EXISTS ruang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(60) NOT NULL,
  kategori_usia ENUM('anak','remaja','dewasa') NOT NULL,
  aktif TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS booking (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pasien_id INT NOT NULL,
  psikolog_id INT NOT NULL,
  ruang_id INT NOT NULL,
  layanan_id INT NOT NULL,
  tanggal DATE NOT NULL,
  jam_mulai TIME NOT NULL,
  jam_selesai TIME NOT NULL,
  durasi_menit INT NOT NULL DEFAULT 30,
  keluhan VARCHAR(500) NULL,
  harga INT NOT NULL,
  status ENUM('menunggu_pembayaran','menunggu_verifikasi','terkonfirmasi','selesai','ditolak','dibatalkan')
    NOT NULL DEFAULT 'menunggu_pembayaran',
  metode VARCHAR(30) NULL,
  bukti_path VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP NULL,
  -- 1 selama booking masih memakai slot; NULL kalau ditolak/dibatalkan (slot bebas lagi)
  slot_aktif TINYINT AS (IF(status IN ('ditolak','dibatalkan'), NULL, 1)) STORED,
  -- PENCEGAHAN BENTROK di level database: psikolog/ruang tidak bisa dobel di tanggal+jam mulai yang sama.
  -- Bentrok yang tumpang-tindih (mis. 09:00-10:00 vs 09:30-10:00) dicegah oleh backend di dalam transaksi + penguncian baris.
  UNIQUE KEY uq_psikolog_slot (psikolog_id, tanggal, jam_mulai, slot_aktif),
  UNIQUE KEY uq_ruang_slot (ruang_id, tanggal, jam_mulai, slot_aktif),
  FOREIGN KEY (pasien_id) REFERENCES pasien(id),
  FOREIGN KEY (psikolog_id) REFERENCES psikolog(id),
  FOREIGN KEY (ruang_id) REFERENCES ruang(id),
  FOREIGN KEY (layanan_id) REFERENCES layanan(id)
) ENGINE=InnoDB;


-- Hasil pemeriksaan psikologis, diisi psikolog setelah sesi selesai. Hanya dibaca pasien pemilik & psikolognya (admin TIDAK).
CREATE TABLE IF NOT EXISTS hasil_pemeriksaan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE,
  judul VARCHAR(120) NULL,
  depresi_skor INT NULL,   depresi_ket VARCHAR(20) NULL,
  kecemasan_skor INT NULL, kecemasan_ket VARCHAR(20) NULL,
  stres_skor INT NULL,     stres_ket VARCHAR(20) NULL,
  total_skor INT NULL,     total_ket VARCHAR(20) NULL,
  kesimpulan TEXT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES booking(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------- Data awal ----------
INSERT INTO users (email, password_hash, role) VALUES
  ('admin@konseling.id', '$2a$10$SB2pNb7m1GZYxxGHHpwb0OS/EeG6w09kdk9E3sKxAzpqjqOo92xf2', 'admin'),
  ('diana@konseling.id', '$2a$10$r1US9CNciceaBLfNRozGSeklV/n.ysTdlgWv2/EJj66eD55nLz4M6', 'psikolog'),
  ('budi@konseling.id',  '$2a$10$sew3K3Sc8ZzjIELS1TEzcuXdB3CRLpjtQ6N9ASvErvasC//E3ZThS', 'psikolog'),
  ('dewi@konseling.id',  '$2a$10$r1US9CNciceaBLfNRozGSeklV/n.ysTdlgWv2/EJj66eD55nLz4M6', 'psikolog');

INSERT INTO psikolog (user_id, kategori, nama, gelar, spesialisasi, hari_praktik, jam_mulai, jam_selesai) VALUES
  (2, 'remaja', 'Diana Rahmawati', 'M.Psi', 'Psikologi Remaja',  '1,2,3,4,5,6', '08:00', '17:00'),
  (3, 'anak',   'Budi Santoso',    'M.Psi', 'Psikologi Anak',    '1,2,3,4,5',   '09:00', '16:00'),
  (4, 'dewasa', 'Dewi Lestari',    'M.Psi', 'Psikologi Dewasa',  '1,2,3,4,5,6', '08:00', '17:00');

INSERT INTO layanan (nama, harga) VALUES ('Konseling Psikologi (per 30 menit)', 500000);

INSERT INTO ruang (nama, kategori_usia) VALUES
  ('Ruang Anak', 'anak'), ('Ruang Remaja', 'remaja'), ('Ruang Dewasa', 'dewasa');
