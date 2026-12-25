import { getDraft, setDraft } from '/js/store/booking-store.js'
import { createBooking } from '/js/features/booking.js'
import { ICON } from '/js/components/icons.js'
import { rupiahTitik, tglLabel, jamLabel, toast, esc, durasiLabel } from '/js/utils/format.js'

const d = getDraft()
if (!d.psikologId) location.replace('/pages/schedule/jadwal.html')

const inisial = (d.psikolog || '').split(' ').map((x) => x[0]).slice(0, 2).join('')
document.getElementById('isi').innerHTML = `
  <div class="card">
    <div class="dok"><div class="foto">${esc(inisial)}</div><div><b>${esc(d.psikolog)}</b><small>Psikolog</small></div></div>
    <div class="baris">${ICON.calendar}<b>${tglLabel(d.tanggal)}</b></div>
    <div class="baris">${ICON.clock}<span>${jamLabel(d.jamMulai, d.jamSelesai)}</span></div>
    <div class="baris">${ICON.clock}<span>Lama sesi: <b>${durasiLabel(d.durasi)}</b></span></div>
    <div class="baris">${ICON.door}<span>${esc(d.ruang)} <small>(otomatis sesuai usia)</small></span></div>
  </div>
  <div class="card">
    <b style="font-size:13px">Keluhan / yang ingin dibahas <small style="font-weight:400">(opsional)</small></b>
    <textarea class="keluhan" id="keluhan" maxlength="500" placeholder="Ceritakan singkat keluhanmu agar psikolog siap">${esc(d.keluhan || '')}</textarea>
  </div>
  <div class="card">
    <b style="font-size:13px">Ringkasan Pesanan</b>
    <div class="rincian" style="margin-top:8px">
      <span>Layanan</span><b>${esc(d.layanan)}</b>
      <span>Jumlah</span><span>${d.durasi / 30} x 30 menit</span>
      <span>Harga per 30 menit</span><span>${rupiahTitik(d.hargaSatuan)}</span>
      <div class="garis"></div>
      <span>Subtotal</span><b>${rupiahTitik(d.harga)}</b>
      <div class="garis"></div>
      <span>Total</span><span class="total-besar">${rupiahTitik(d.harga)}</span>
    </div>
  </div>`

// Tombol lanjut = sistem memvalidasi jadwal, mengalokasikan ruang, dan mengunci slot
document.getElementById('lanjut').onclick = async (e) => {
  e.target.disabled = true
  try {
    if (!d.bookingId) {
      const keluhan = document.getElementById('keluhan').value.trim()
      const b = await createBooking({ tanggal: d.tanggal, jamMulai: d.jamMulai, durasi: d.durasi, keluhan })
      setDraft({ bookingId: b.id, ruang: b.ruang, nomor: b.nomor, psikolog: b.psikolog, keluhan })
    }
    location.href = '/pages/payment/pilih-metode.html'
  } catch (err) {
    toast(err.message)
    e.target.disabled = false
    if (/orang lain|terpakai|lewat|tidak tersedia|di luar jam/.test(err.message)) setTimeout(() => (location.href = '/pages/schedule/jadwal.html'), 2200)
  }
}
