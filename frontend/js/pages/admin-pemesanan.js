import { daftarBooking, verifikasi } from '/js/features/admin.js'
import { API_ORIGIN } from '/js/config.js'
import { rupiah, tglLabel, jamLabel, badge, toast, esc, KATEGORI, durasiLabel } from '/js/utils/format.js'

// ---- Kirim invoice lewat WhatsApp (bukan email) ----
// Memakai tautan click-to-chat wa.me: WhatsApp admin terbuka dengan pesan sudah terisi, admin tinggal menekan Kirim.
function nomorWa(wa) {
  const n = String(wa || '').replace(/\D/g, '')
  if (n.startsWith('62')) return n
  if (n.startsWith('0')) return '62' + n.slice(1)
  return '62' + n
}
function teksInvoice(b) {
  return [
    `Halo ${b.pasien.nama}, terima kasih telah melakukan reservasi di Family Counseling.`,
    '',
    `*INVOICE ${b.nomor}*`,
    'Status: Pembayaran terkonfirmasi',
    `Layanan: ${b.layanan}`,
    `Tanggal: ${tglLabel(b.tanggal)}`,
    `Jam: ${jamLabel(b.jamMulai, b.jamSelesai)} (${durasiLabel(b.durasi)})`,
    `Psikolog: ${b.psikolog}`,
    `Ruangan: ${b.ruang}`,
    `Biaya: ${b.durasi / 30} x ${rupiah(b.harga / (b.durasi / 30))} (per 30 menit)`,
    `Total: ${rupiah(b.harga)}${b.metode ? ' (Transfer ' + b.metode + ')' : ''}`,
    '',
    'Invoice lengkap juga dapat dilihat di menu Invoice pada aplikasi. Sampai jumpa di sesi konseling.',
  ].join('\n')
}
const linkWa = (b) => `https://wa.me/${nomorWa(b.pasien.wa)}?text=${encodeURIComponent(teksInvoice(b))}`

const box = document.getElementById('daftar')
const filter = document.getElementById('filter')
filter.value = new URLSearchParams(location.search).get('status') || ''

async function muat() {
  box.innerHTML = '<p class="legend">Memuat...</p>'
  try {
    const list = await daftarBooking(filter.value)
    if (!list.length) { box.innerHTML = '<p class="kosong">Tidak ada pemesanan.</p>'; return }
    box.innerHTML = list.map((b) => `
      <div class="card">
        <div class="kepala"><b>${esc(b.pasien.nama)}</b>${badge(b.status)}</div>
        <dl class="kv">
          <dt>No. Booking</dt><dd>${b.nomor}</dd>
          <dt>Pasien</dt><dd>${b.pasien.usia} th &middot; <span class="cat ${b.kategoriUsia}">${KATEGORI[b.kategoriUsia].split(' (')[0]}</span></dd>
          <dt>WhatsApp</dt><dd><a href="https://wa.me/${nomorWa(b.pasien.wa)}" target="_blank" rel="noopener" style="color:var(--biru)">${esc(b.pasien.wa)}</a></dd>
          <dt>Psikolog</dt><dd>${esc(b.psikolog)}</dd>
          <dt>Jadwal</dt><dd>${tglLabel(b.tanggal)}<br>${jamLabel(b.jamMulai, b.jamSelesai)} (${durasiLabel(b.durasi)})</dd>
          <dt>Ruang</dt><dd>${esc(b.ruang)} <small>(otomatis)</small></dd>
          <dt>Total</dt><dd>${rupiah(b.harga)} ${b.metode ? '&middot; TF ' + esc(b.metode) : ''}</dd>
        </dl>
        ${b.buktiUrl ? `<a class="bukti" href="${API_ORIGIN + b.buktiUrl}" target="_blank" rel="noopener"><img src="${API_ORIGIN + b.buktiUrl}" alt="Bukti transfer"></a>` : ''}
        ${['terkonfirmasi', 'selesai'].includes(b.status) ? `<div class="aksi"><a class="btn-kecil ok" href="${esc(linkWa(b))}" target="_blank" rel="noopener">Kirim Invoice via WhatsApp</a></div>` : ''}
        ${b.status === 'menunggu_verifikasi' ? `<div class="aksi"><button class="btn-kecil ok" data-ok="${b.id}">Konfirmasi</button><button class="btn-kecil bahaya" data-tolak="${b.id}">Tolak</button></div>` : ''}
      </div>`).join('')
    const aksi = (sel, a, tanya) => box.querySelectorAll(sel).forEach((x) => (x.onclick = async () => {
      if (!confirm(tanya)) return
      try { await verifikasi(x.dataset[a === 'konfirmasi' ? 'ok' : 'tolak'], a); toast(a === 'konfirmasi' ? 'Dikonfirmasi & diteruskan ke psikolog. Klik "Kirim Invoice via WhatsApp" untuk mengirim ke pasien.' : 'Pemesanan ditolak, jadwal dilepas'); muat() }
      catch (e) { toast(e.message) }
    }))
    aksi('[data-ok]', 'konfirmasi', 'Bukti transfer valid? Pemesanan akan dikonfirmasi.')
    aksi('[data-tolak]', 'tolak', 'Tolak pemesanan ini? Jadwal dan ruang akan dilepas.')
  } catch (e) { box.innerHTML = `<p class="kosong">${esc(e.message)}</p>` }
}
filter.onchange = muat
muat()
