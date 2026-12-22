import { getDraft } from '/js/store/booking-store.js'
import { getBooking } from '/js/features/booking.js'
import { tglLabel, jamLabel, toast, esc } from '/js/utils/format.js'

const id = new URLSearchParams(location.search).get('id') || getDraft().bookingId
if (!id) location.replace('/pages/schedule/jadwal.html')
getBooking(id).then((b) => {
  document.getElementById('baris').innerHTML = `<tr><td>${tglLabel(b.tanggal)}</td><td>${jamLabel(b.jamMulai, b.jamSelesai)}</td><td>${esc(b.psikolog)}</td><td>${esc(b.ruang)}</td><td>${esc(b.pasien.nama)}</td><td>TF/${esc(b.metode)}</td></tr>`
  document.getElementById('lanjut').href = `/pages/invoice/invoice.html?id=${b.id}`
}).catch((e) => toast(e.message))
