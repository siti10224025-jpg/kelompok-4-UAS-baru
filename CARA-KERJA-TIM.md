# Cara kerja tim (Git per fitur)

## Urutan yang disarankan

1. **Ketua menjalankan proyek ini sampai jalan di laptopnya** (lihat README), lalu membuat repo GitHub dan menaruh
   semuanya sebagai **commit pertama** di branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Struktur awal dan kerangka aplikasi"
   git branch -M main
   git remote add origin https://github.com/<akun>/<repo>.git
   git push -u origin main
   ```
   `.gitignore` sudah mengecualikan `node_modules` dan `backend/.env` (jangan pernah di-commit).
2. **Anggota lain** clone repo, jalankan README (3 langkah) di laptop masing-masing, pastikan jalan.
   Folder `docker-mysql` dibagikan terpisah (atau taruh di repo yang sama sebagai folder sendiri).
3. **Tiap anggota membuat branch sendiri per fitur**, mengerjakan, commit, push, lalu buka Pull Request:
   ```bash
   git checkout main && git pull
   git checkout -b fitur/jadwal-pasien
   # ...kerjakan, lalu:
   git add .
   git commit -m "Tambah pilihan jam di halaman jadwal"
   git push -u origin fitur/jadwal-pasien
   ```
4. **Ketua mereview dan merge** Pull Request satu per satu. Sebelum mulai fitur baru: `git checkout main && git pull`.

Dengan cara ini history commit memperlihatkan siapa mengerjakan fitur apa. Jadi tidak perlu menahan semuanya sampai
sempurna: yang penting commit pertama sudah jalan, lalu tiap fitur disempurnakan di branch masing-masing.

## Pembagian fitur (5 orang)

Setiap orang hanya mengubah file miliknya supaya tidak bentrok saat digabung.

| # | Fitur | Backend (`backend/src/`) | Frontend (`frontend/`) |
|---|-------|--------------------------|------------------------|
| 1 | **Akun & data diri** | `routes/auth.js`, `routes/pasien.js` | `pages/auth/*`, `pages/onboarding/*`, `js/pages/{login,register,lupa,lengkapi}.js` |
| 2 | **Jadwal & alokasi ruang otomatis** (inti proyek) | `routes/jadwal.js`, `routes/booking.js`, `services/alokasiRuang.js` | `pages/schedule/*`, `pages/orders/ringkasan.html`, `js/pages/{jadwal,ringkasan}.js` |
| 3 | **Pembayaran & invoice** | `routes/pembayaran.js`, `middleware/upload.js` | `pages/payment/*`, `pages/orders/{konfirmasi,pesanan}.html`, `pages/invoice/*`, `js/pages/{metode,transfer,konfirmasi,invoice,pesanan}.js` |
| 4 | **Admin: pemesanan, verifikasi, peta ruang, dashboard** | `routes/admin/pemesanan.js` | `pages/admin/{dashboard,pemesanan,peta-ruang}.html`, `js/pages/admin-{dashboard,pemesanan,peta}.js` |
| 5 | **Admin: pasien/psikolog/ruang + halaman psikolog** | `routes/admin/{pasien,psikolog,ruang}.js`, `routes/psikolog.js` | `pages/admin/{pasien,psikolog,ruang}.html`, `pages/psikolog/*`, `js/pages/admin-{pasien,psikolog,ruang}.js`, `js/pages/psikolog-*.js` |

**File bersama** (kabari ketua dulu sebelum mengubah): `docker-mysql/init/konseling.sql` (skema database), `css/*.css`, `js/utils/format.js`,
`js/services/api.js`, `js/components/*`, `backend/src/app.js`.

## Kalau terjadi error

- `Tidak bisa terhubung ke MySQL` : Docker/MySQL belum menyala (`1-nyalakan-mysql.bat`), tunggu sekitar 30 detik.
- Halaman kosong / tidak ada data : backend belum jalan (`mulai-backend.bat`).
- Tampilan tidak berubah setelah edit : tekan Ctrl+Shift+R (service worker PWA menyimpan cache).
