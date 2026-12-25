// Alamat backend.
//  - Dibuka lewat backend (http://localhost:3000)      -> API di alamat yang sama
//  - Dibuka lewat Live Server (port lain, mis. 5500)   -> API di port 3000 pada host yang sama
export const API_ORIGIN = location.port === '3000' ? '' : `${location.protocol}//${location.hostname}:3000`
export const API_URL = API_ORIGIN + '/api'

// Kontak klinik untuk tombol di halaman awal (index.html). ISI DENGAN DATA ASLI:
//  - whatsapp : nomor format internasional tanpa + dan spasi, contoh '6281234567890'
//  - maps     : tautan lokasi dari Google Maps (tombol Bagikan > Salin link)
//  - instagram: tautan profil, contoh 'https://instagram.com/namaakun'
// Kalau dikosongkan, tombol memakai alamat bawaan di index.html.
export const KONTAK = { whatsapp: '', maps: '', instagram: '' }
