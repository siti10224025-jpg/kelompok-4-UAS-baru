import { getBookingPsikolog, simpanHasil } from '/js/features/psikolog.js'
import { tglLabel, jamLabel, durasiLabel, toast, esc } from '/js/utils/format.js'

const $ = (id) => document.getElementById(id)
const id = new URLSearchParams(location.search).get('id')
if (!id) location.replace('/pages/psikolog/jadwal.html')

const ASPEK = [['depresi', 'Depresi'], ['kecemasan', 'Kecemasan'], ['stres', 'Stres'], ['total', 'TOTAL']]
const KET = ['NORMAL', 'RINGAN', 'SEDANG', 'BERAT', 'SANGAT BERAT']

$('skor').innerHTML = ASPEK.map(([k, label]) => `
  <div class="skor-grid"><span>${label}</span>
    <input type="number" min="0" max="999" id="${k}-skor" inputmode="numeric" placeholder="0">
    <select id="${k}-ket"><option value="">-</option>${KET.map((x) => `<option>${x}</option>`).join('')}</select></div>`).join('')

getBookingPsikolog(id).then((b) => {
  $('info').innerHTML = `<div class="card"><b>${esc(b.pasien.nama)}</b> (${b.pasien.usia} th)
    <dl class="kv"><dt>No. Booking</dt><dd>${b.nomor}</dd><dt>Jadwal</dt><dd>${tglLabel(b.tanggal)}<br>${jamLabel(b.jamMulai, b.jamSelesai)} (${durasiLabel(b.durasi)})</dd>
    ${b.keluhan ? `<dt>Keluhan</dt><dd>${esc(b.keluhan)}</dd>` : ''}</dl></div>`
  const h = b.hasil
  if (!h) return
  $('judul').value = h.judul || ''
  $('kesimpulan').value = h.kesimpulan || ''
  ASPEK.forEach(([k]) => { if (h[k]) { $(`${k}-skor`).value = h[k].skor; $(`${k}-ket`).value = h[k].ket } })
}).catch((e) => toast(e.message))

$('form').onsubmit = async (e) => {
  e.preventDefault()
  const d = { judul: $('judul').value, kesimpulan: $('kesimpulan').value }
  ASPEK.forEach(([k]) => (d[k] = { skor: $(`${k}-skor`).value, ket: $(`${k}-ket`).value }))
  const tidakLengkap = ASPEK.some(([k]) => ($(`${k}-skor`).value === '') !== ($(`${k}-ket`).value === ''))
  if (tidakLengkap) return toast('Skor dan keterangan tiap aspek harus diisi berpasangan')
  try {
    await simpanHasil(id, d)
    toast('Hasil tersimpan, sesi ditandai selesai')
    setTimeout(() => (location.href = '/pages/psikolog/jadwal.html'), 1000)
  } catch (err) { toast(err.message) }
}
