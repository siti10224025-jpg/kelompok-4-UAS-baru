# Sistem Sinkronisasi Jadwal Konseling Psikologi

Tugas UTS Pemrograman Web - Kelompok 4. Website mobile-first (bisa dipasang di HP sebagai PWA).

**Fitur inti:** ruang konseling dialokasikan **otomatis sesuai usia pasien** dan disinkronkan dengan jadwal psikolog,
sehingga jadwal dan ruang tidak bentrok.

| Kategori | Usia | Ruang |
|----------|------|-------|
| Anak-anak | 0 - 10 tahun | Ruang Anak |
| Remaja | 11 - 27 tahun | Ruang Remaja |
| Dewasa | 28 tahun ke atas | Ruang Dewasa |

## Tiga peran
| Peran | Tugasnya |
|-------|----------|
| **Pasien** | Daftar, lengkapi data diri, pilih jadwal, bayar (upload bukti transfer), lihat invoice |
| **Admin** | Mengatur sistem: lihat siapa yang memesan, verifikasi pembayaran, kelola pasien, psikolog, jadwal praktik, ruang, peta ruang |
| **Psikolog** | Melihat jadwal konseling pasien yang sudah lolos validasi sistem |

## Cara menjalankan (3 langkah, tinggal klik)

Yang perlu terpasang sekali saja: **VS Code** (+ ekstensi *Live Server*), **Node.js LTS**, **Docker Desktop**.

1. **Database**: buka folder `docker-mysql` (folder terpisah), klik dua kali `1-nyalakan-mysql.bat`.
2. **Backend**: di folder ini klik dua kali **`mulai-backend.bat`**. Jendela hitamnya jangan ditutup.
   (Pertama kali otomatis `npm install` dan membuat `backend/.env`.)
3. **Web**: buka folder ini (`kelompok-4-UAS-baru`) di VS Code, klik kanan `frontend/index.html`, pilih **Open with Live Server**.

Selain Live Server, web juga bisa dibuka langsung di `http://localhost:3000` selama backend jalan.

### Akun bawaan
| Peran | Email | Password |
|-------|-------|----------|
| Admin | admin@konseling.id | admin123 |
| Psikolog (Anak 0-10 th) | budi@konseling.id (Sen-Jum) | psikolog123 |
| Psikolog (Remaja 11-27 th) | diana@konseling.id (Sen-Sab) | psikolog123 |
| Psikolog (Dewasa 28 th+) | dewi@konseling.id (Sen-Sab) | psikolog123 |
| Pasien | daftar sendiri lewat "Daftar Akun Baru" | - |

Cara mencoba sinkronisasi: daftar dua pasien remaja, pesan jam yang sama dengan psikolog berbeda. Pasien kedua melihat jam itu
dicoret karena Ruang Remaja sudah terpakai. Pasien dewasa di jam yang sama tetap bisa memesan (dapat Ruang Dewasa).
Admin bisa melihat semuanya di menu **Peta Ruang**.

## Struktur folder
```
kelompok-4-UAS-baru/
├─ mulai-backend.bat        klik dua kali untuk menyalakan backend
├─ backend/                 API Node.js + Express (terhubung ke MySQL)
│  └─ src/  routes/ (auth, pasien, jadwal, booking, pembayaran, psikolog, admin/*)
│            services/ (alokasiRuang.js = aturan usia -> ruang), middleware/, config/db.js
└─ frontend/                HTML/CSS/JS mobile (PWA)
   └─ pages/ (auth, onboarding, home, schedule, orders, payment, invoice, admin, psikolog), js/, css/, img/
```
Database ada di folder terpisah `docker-mysql`. Pembagian tugas tim dan Git ada di **CARA-KERJA-TIM.md**.

## Kalau error
- `Tidak bisa terhubung ke MySQL`: Docker Desktop / MySQL belum menyala (langkah 1), tunggu sekitar 30 detik lalu coba lagi.
- Login gagal / data kosong: backend belum jalan (langkah 2).
- Tampilan tidak berubah setelah edit: tekan Ctrl+Shift+R (PWA menyimpan cache).
- Setelah database di-reset: tutup lalu jalankan ulang `mulai-backend.bat`.


## Aturan layanan (terbaru)

- 3 psikolog, masing-masing satu kategori usia (anak / remaja / dewasa). **Pasien tidak memilih psikolog**: sistem memilihkan psikolog + ruang otomatis dari usia.
- Tarif **Rp500.000 per 30 menit**. Pasien memilih lama sesi 30 / 60 / 90 menit (Rp500.000 / Rp1.000.000 / Rp1.500.000). Jam mulai kelipatan 30 menit.
- Bentrok dicek per rentang waktu (tumpang-tindih), bukan hanya jam mulai yang sama.
- Setelah sesi, psikolog menekan **Selesai & Isi Hasil** (skor Depresi/Kecemasan/Stres/Total + keterangan + kesimpulan). Hasil tampil di invoice pasien. Admin hanya melihat status "Selesai", bukan isi hasil.
- Database lama harus dibuat ulang: jalankan `reset-database.bat` di folder Docker (skema berubah).
