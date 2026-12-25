import { getDraft } from '/js/store/booking-store.js'
import { getBooking, myBookings } from '/js/features/booking.js'
import { rupiah, tglLabel, jamLabel, STATUS, KATEGORI, KET_WARNA, durasiLabel, toast, esc } from '/js/utils/format.js'

const el = document.getElementById('inv')

async function muat() {
  const id = new URLSearchParams(location.search).get('id') || getDraft().bookingId
  if (id) return getBooking(id)
  const terbaru = (await myBookings())[0]        // menu Invoice tanpa id -> pemesanan terbaru
  return terbaru ? getBooking(terbaru.id) : null
}

const BARIS_SKOR = [['depresi', 'Depresi'], ['kecemasan', 'Kecemasan'], ['stres', 'Stres'], ['total', 'TOTAL']]

function bagianHasil(b) {
  if (b.status !== 'selesai') return ''
  const h = b.hasil
  if (!h) return '<p style="margin-top:10px"><b>Laporan Hasil Pemeriksaan Psikologis</b><br>Hasil belum diisi psikolog.</p>'
  const baris = BARIS_SKOR.filter(([k]) => h[k]).map(([k, label]) =>
    `<tr><td>${label}</td><td>${h[k].skor}</td><td class="ket" style="color:${KET_WARNA[h[k].ket] || '#000'}">${esc(h[k].ket)}</td></tr>`).join('')
  return `
  <div class="hasil-judul">Laporan Hasil Pemeriksaan Psikologis</div>
  ${h.judul ? `<div class="hasil-sub"><b>${esc(h.judul)}</b></div>` : ''}
  <table class="tabel-skor"><thead><tr><th>Aspek</th><th>Skor</th><th>Keterangan</th></tr></thead><tbody>${baris}</tbody></table>
  ${h.kesimpulan ? `<div class="catatan-hasil"><b>Kesimpulan psikolog:</b><br>${esc(h.kesimpulan)}</div>` : ''}
  <p style="margin-top:6px;color:#666">Dokumen ini bersifat rahasia dan hanya untuk pasien yang bersangkutan.</p>`
}

muat().then((b) => {
  if (!b) {
    el.innerHTML = '<p class="kosong">Belum ada invoice.<br>Buat pemesanan dulu di menu Jadwal.</p>'
    return document.getElementById('unduh').remove()
  }
  const p = b.pasien
  const qty = b.durasi / 30
  const satuan = b.harga / qty
  el.innerHTML = `
  <div class="kotak kop">
    <div class="kiri"><img src="/img/logo.png" alt=""><div><b style="font-size:12px">Family Counseling</b><br>Jalan HZ. Mustofa No.87<br>KOTA TASIKMALAYA</div></div>
    <div class="no"><b>INVOICE</b><br><b>${b.nomor}</b><br>Tanggal : ${b.dibuat.slice(0, 10)}</div>
  </div>
  <div class="dua">
    <div class="kotak"><h4>INFORMASI DATA PASIEN</h4><dl>
      <dt>Tanggal Order</dt><dd>: ${b.dibuat.slice(0, 10)}</dd>
      <dt>Nama Lengkap</dt><dd>: ${esc(p.nama)}</dd>
      <dt>NIK</dt><dd>: ${esc(p.nik)}</dd>
      <dt>Alamat</dt><dd>: ${esc(p.alamat)}</dd>
      <dt>Kota</dt><dd>: ${esc(p.kota || '-')}</dd>
      <dt>No. WA</dt><dd>: ${esc(p.wa)}</dd>
      <dt>Tanggal Lahir</dt><dd>: ${esc(p.ttl)} (${p.usia} th)</dd></dl></div>
    <div class="kotak"><h4>INFORMASI DATA RESERVASI</h4><dl>
      <dt>No. Booking</dt><dd>: ${b.nomor}</dd>
      <dt>Tanggal Reservasi</dt><dd>: ${tglLabel(b.tanggal)}</dd>
      <dt>Jam</dt><dd>: ${jamLabel(b.jamMulai, b.jamSelesai)} (${durasiLabel(b.durasi)})</dd>
      <dt>Jenis Janji Temu</dt><dd>: RESERVASI</dd>
      <dt>Psikolog</dt><dd>: ${esc(b.psikolog)}</dd>
      <dt>Unit</dt><dd>: Psikologi ${esc(KATEGORI[b.kategoriUsia].split(' (')[0])}</dd>
      <dt>Ruangan</dt><dd>: ${esc(b.ruang.replace(/^Ruang /, ''))}</dd></dl></div>
  </div>
  <table><thead><tr><th>NO</th><th>Nama Item</th><th>Qty</th><th>Satuan</th><th>Harga</th><th>Disc</th><th>Total</th></tr></thead>
    <tbody>
      <tr><td>1</td><td>${esc(b.layanan.replace(/ \(per 30 menit\)/, ''))}</td><td>${qty}</td><td>30 menit</td><td>${rupiah(satuan)}</td><td>0</td><td>${rupiah(b.harga)}</td></tr>
      <tr><td></td><td>TREATMENT TAMBAHAN</td><td></td><td></td><td></td><td></td><td></td></tr>
    </tbody></table>
  <div class="jml">TOTAL : ${rupiah(b.harga)}</div>
  <p style="margin-top:8px">Metode: ${b.metode ? 'Transfer ' + esc(b.metode) : '-'} &middot; Status: <b>${STATUS[b.status][0]}</b></p>
  ${bagianHasil(b)}`
  document.getElementById('unduh').onclick = () => print()
}).catch((e) => toast(e.message))
