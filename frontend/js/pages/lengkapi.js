import { ICON } from '/js/components/icons.js'
import { getProfil, saveProfil } from '/js/features/pasien.js'
import { toast, kategoriUsia, KATEGORI } from '/js/utils/format.js'

document.querySelectorAll('[data-i]').forEach((el) => el.insertAdjacentHTML('afterbegin', ICON[el.dataset.i]))
const $ = (id) => document.getElementById(id)
const HINT_AWAL = $('kat').innerHTML

// tampilkan ruang yang akan dipakai begitu usia diketik
$('usia').addEventListener('input', () => {
  const v = $('usia').value
  $('kat').innerHTML = v === '' ? HINT_AWAL : `Kategori: <b>${KATEGORI[kategoriUsia(Number(v))]}</b>. Ruang konseling akan dialokasikan otomatis.`
})

getProfil().then((p) => {
  $('nama').value = p.nama || ''
  ;['usia', 'ttl', 'wa', 'nik', 'alamat', 'kota'].forEach((k) => { if (p[k] != null) $(k).value = p[k] })
  $('usia').dispatchEvent(new Event('input'))
}).catch((e) => toast(e.message))

$('form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const data = {
    nama: $('nama').value.trim(), usia: $('usia').value, ttl: $('ttl').value.trim(),
    wa: $('wa').value.replace(/[\s-]/g, ''), nik: $('nik').value.trim(), alamat: $('alamat').value.trim(), kota: $('kota').value.trim(),
  }
  if (!data.nama || data.usia === '' || !data.ttl || !data.wa || !data.nik || !data.alamat) return toast('Mohon lengkapi semua data')
  if (!/^\d{9,15}$/.test(data.wa)) return toast('No WhatsApp harus 9-15 angka')
  if (!/^\d{16}$/.test(data.nik)) return toast('NIK harus 16 digit')
  try {
    const r = await saveProfil(data)
    toast(`Tersimpan. Kategori: ${KATEGORI[r.kategori]}`)
    setTimeout(() => (location.href = '/pages/home/beranda.html'), 900)
  } catch (err) { toast(err.message) }
})
