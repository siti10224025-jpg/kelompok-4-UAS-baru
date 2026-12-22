import { daftarPasien } from '/js/features/admin.js'
import { toast, esc, KATEGORI } from '/js/utils/format.js'

const $ = (id) => document.getElementById(id)
let data = []

function tampil() {
  const q = $('cari').value.trim().toLowerCase()
  const hasil = data.filter((p) => !q || (p.nama || '').toLowerCase().includes(q) || (p.email || '').toLowerCase().includes(q))
  $('daftar').innerHTML = hasil.length ? hasil.map((p) => `
    <div class="card"><div class="kepala"><b>${esc(p.nama)}</b>${p.kategori ? `<span class="cat ${p.kategori}">${KATEGORI[p.kategori].split(' (')[0]}</span>` : '<span class="badge">Data belum lengkap</span>'}</div>
      <dl class="kv">
        <dt>Email</dt><dd>${esc(p.email)}</dd>
        <dt>Usia</dt><dd>${p.usia ?? '-'}</dd>
        <dt>TTL</dt><dd>${esc(p.ttl || '-')}</dd>
        <dt>WhatsApp</dt><dd>${esc(p.wa || '-')}</dd>
        <dt>NIK</dt><dd>${esc(p.nik || '-')}</dd>
        <dt>Alamat</dt><dd>${esc(p.alamat || '-')}</dd>
        <dt>Pemesanan</dt><dd>${p.jumlahBooking}x</dd>
      </dl></div>`).join('') : '<p class="kosong">Tidak ada pasien.</p>'
}

$('cari').oninput = tampil
daftarPasien().then((d) => { data = d; tampil() }).catch((e) => toast(e.message))
