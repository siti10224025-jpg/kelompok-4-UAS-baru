import { getDraft } from '/js/store/booking-store.js'
import { ICON } from '/js/components/icons.js'
import { dropzone } from '/js/components/dropzone.js'
import { uploadBukti } from '/js/features/booking.js'
import { rupiahTitik, tglLabel, toast } from '/js/utils/format.js'

const d = getDraft()
if (!d.bookingId || !d.metode) location.replace('/pages/schedule/jadwal.html')
document.getElementById('bank').textContent = d.metode
document.getElementById('total').textContent = rupiahTitik(d.harga)
document.getElementById('batas').innerHTML = `${ICON.info}<span>Lakukan transfer ke Rekening ${d.metode} berikut sebelum ${tglLabel(d.tanggal)} pukul ${d.jamMulai.replace(':', '.')} WIB</span>`
document.getElementById('batas').querySelector('svg').style.cssText = 'width:18px;flex:none'

document.getElementById('salin').onclick = async () => {
  try { await navigator.clipboard.writeText('123456789012'); toast('Nomor rekening disalin') } catch { toast('Salin manual: 1234 5678 9012') }
}
let berkas = null
dropzone(document.getElementById('dz'), (f) => (berkas = f))

document.getElementById('kirim').onclick = async (e) => {
  if (!berkas) return toast('Upload bukti transfer dulu')
  e.target.disabled = true
  try {
    await uploadBukti(d.bookingId, berkas, d.metode)
    location.href = '/pages/orders/konfirmasi.html'
  } catch (err) { toast(err.message); e.target.disabled = false }
}
