import { ringkasan } from '/js/features/admin.js'
import { toast } from '/js/utils/format.js'

ringkasan().then((r) => {
  document.getElementById('stat').innerHTML = `
    <div class="stat"><b>${r.total}</b><span>Total pemesanan</span></div>
    <div class="stat coklat"><b>${r.menunggu}</b><span>Menunggu verifikasi</span></div>
    <div class="stat"><b>${r.terkonfirmasi}</b><span>Terkonfirmasi</span></div>
    <div class="stat"><b>${r.selesai}</b><span>Sesi selesai</span></div>
    <div class="stat abu"><b>${r.belumBayar}</b><span>Belum bayar</span></div>
    <div class="stat abu"><b>${r.pasien}</b><span>Pasien terdaftar</span></div>
    <div class="stat abu"><b>${r.ruang}</b><span>Ruang aktif</span></div>`
}).catch((e) => toast(e.message))
