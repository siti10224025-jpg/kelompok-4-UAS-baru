import { getDraft, setDraft } from '/js/store/booking-store.js'
import { rupiah } from '/js/utils/format.js'
import { BANKS } from '/js/features/payment.js'

const d = getDraft()
if (!d.bookingId) location.replace('/pages/schedule/jadwal.html')
document.getElementById('total').textContent = rupiah(d.harga)
let bank = d.metode || 'BCA'
const grid = document.getElementById('grid')
const tampil = () => {
  document.querySelector('.metode .bank').textContent = bank
  document.querySelector('.metode .nama').textContent = 'Bank ' + bank
  grid.innerHTML = BANKS.map((b) => `<button class="${b === bank ? 'aktif' : ''}" data-b="${b}">${b}<span>&#8250;</span></button>`).join('')
  grid.querySelectorAll('button').forEach((x) => (x.onclick = () => { bank = x.dataset.b; tampil() }))
}
tampil()
document.getElementById('toggle').onclick = (e) => { grid.hidden = !grid.hidden; e.target.innerHTML = grid.hidden ? '&#8963;' : '&#8964;' }
document.getElementById('lanjut').onclick = () => { setDraft({ metode: bank }); location.href = '/pages/payment/instruksi-transfer.html' }
