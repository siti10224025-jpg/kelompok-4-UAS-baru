# MySQL untuk Konseling Psikologi (Docker)

Folder ini **terpisah** dari proyek VS Code. Isinya hanya database.

## Yang perlu terpasang
**Docker Desktop** (https://www.docker.com/products/docker-desktop). Setelah pasang, buka aplikasinya dan tunggu sampai berstatus *running*.

## Cara pakai
1. Klik dua kali **`1-nyalakan-mysql.bat`** (pertama kali agak lama karena mengunduh MySQL, tunggu sampai muncul "Selesai").
2. Database `konseling` beserta tabel dan akun bawaan **dibuat otomatis**. Tidak perlu import apa pun.
3. Selesai. Lanjut ke folder `backend` dan `frontend`.

Lewat terminal: `docker compose up -d` (nyalakan) dan `docker compose stop` (matikan).

| File | Fungsi |
|------|--------|
| `1-nyalakan-mysql.bat` | Menyalakan MySQL (dan phpMyAdmin) |
| `2-matikan-mysql.bat` | Mematikan, data tetap aman |
| `reset-database.bat` | Mengulang database dari nol (data dihapus) |
| `init/konseling.sql` | Tabel + data awal, dijalankan otomatis saat start pertama |
| `docker-compose.yml` | Pengaturan Docker |

## Info koneksi
- MySQL: `localhost:3306`, user `root`, password `root`, database `konseling`
- phpMyAdmin (melihat isi database): http://localhost:8080

## Kalau bermasalah
- **Port 3306 sudah dipakai**: matikan MySQL XAMPP/Laragon dulu (stop service MySQL-nya), lalu nyalakan lagi.
- **Mengubah `init/konseling.sql`**: file itu hanya dibaca saat database pertama dibuat. Setelah diubah, jalankan `reset-database.bat`.
