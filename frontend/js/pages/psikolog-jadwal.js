import { jadwalSaya, riwayatSaya } from '/js/features/psikolog.js'
import { tglLabel, jamLabel, badge, toast, esc, KATEGORI, durasiLabel, isoLokal } from '/js/utils/format.js'

const sekarang = () => { const d = new Date(); return `${isoLokal(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

const kartu = (b, selesai) => {
  const mulaiLewat = `${b.tanggal} ${b.jamMulai}` <= sekarang()
  const aksi = selesai
    ? `<a class="btn-kecil" href="/pages/psikolog/hasil.html?id=${b.id}">Lihat / Ubah Hasil</a>`
    : b.status === 'terkonfirmasi'
      ? (mulaiLewat
        ? `<a class="btn-kecil ok" href="/pages/psikolog/hasil.html?id=${b.id}">Selesai &amp; Isi Hasil</a>`
        : '<small style="color:#777">Tombol hasil aktif saat sesi dimulai</small>')
      : ''
  return `<div class="card"><div class="kepala"><b>${jamLabel(b.jamMulai, b.jamSelesai)}</b>${badge(b.status)}</div>
    <dl class="kv"><dt>Pasien</dt><dd><b>${esc(b.pasien.nama)}</b> (${b.pasien.usia} th)</dd>
      <dt>Durasi</dt><dd>${durasiLabel(b.durasi)}</dd>
      <dt>Kategori</dt><dd><span class="cat ${b.kategoriUsia}">${KATEGORI[b.kategoriUsia].split(' (')[0]}</span></dd>
      <dt>Ruang</dt><dd>${esc(b.ruang)}</dd>
      ${b.keluhan ? `<dt>Keluhan</dt><dd>${esc(b.keluhan)}</dd>` : ''}
      <dt>WhatsApp</dt><dd>${esc(b.pasien.wa)}</dd></dl>
    ${aksi ? `<div class="aksi">${aksi}</div>` : ''}</div>`
}

function kelompok(list, selesai) {
  const perHari = {}
  list.forEach((b) => (perHari[b.tanggal] ||= []).push(b))
  return Object.entries(perHari).map(([tgl, items]) =>
    `<h3 style="font-size:14px;margin:16px 0 8px">${tglLabel(tgl)}</h3>${items.map((b) => kartu(b, selesai)).join('')}`).join('')
}

Promise.all([jadwalSaya(), riwayatSaya()]).then(([jadwal, riwayat]) => {
  const box = document.getElementById('daftar')
  box.innerHTML = (jadwal.length ? kelompok(jadwal, false) : '<p class="kosong">Belum ada jadwal konseling.</p>')
    + (riwayat.length ? `<h2 style="font-size:16px;margin:26px 0 0">Sesi Selesai</h2>${kelompok(riwayat, true)}` : '')
}).catch((e) => toast(e.message))
