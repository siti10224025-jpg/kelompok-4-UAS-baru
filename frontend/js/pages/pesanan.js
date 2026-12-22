import { myBookings, cancelBooking } from '/js/features/booking.js'
import { setDraft } from '/js/store/booking-store.js'
import { rupiah, tglLabel, jamLabel, badge, toast, esc, durasiLabel } from '/js/utils/format.js'

const box = document.getElementById('daftar')

async function muat() {
  try {
    const list = await myBookings()
    if (!list.length) { box.innerHTML = '<p class="kosong">Belum ada pemesanan.</p>'; return }
    box.innerHTML = list.map((b) => `
      <div class="card"><div class="kepala"><b>${esc(b.psikolog)}</b>${badge(b.status)}</div>
        <div class="baris"><span>${tglLabel(b.tanggal)} &middot; ${jamLabel(b.jamMulai, b.jamSelesai)} (${durasiLabel(b.durasi)})</span></div>
        <div class="baris"><span>${esc(b.ruang)} &middot; ${rupiah(b.harga)} &middot; No. ${b.nomor}</span></div>
        <div class="aksi">
          <a class="btn-kecil" href="/pages/invoice/invoice.html?id=${b.id}">Lihat Invoice</a>
          ${b.status === 'menunggu_pembayaran' ? `<button class="btn-kecil ok" data-bayar="${b.id}">Lanjut Bayar</button><button class="btn-kecil bahaya" data-batal="${b.id}">Batalkan</button>` : ''}
        </div></div>`).join('')
    box.querySelectorAll('[data-bayar]').forEach((x) => (x.onclick = () => {
      const b = list.find((i) => i.id === Number(x.dataset.bayar))
      setDraft({ bookingId: b.id, psikolog: b.psikolog, tanggal: b.tanggal, jamMulai: b.jamMulai, jamSelesai: b.jamSelesai, durasi: b.durasi, ruang: b.ruang, layanan: b.layanan, harga: b.harga, metode: 'BCA' })
      location.href = '/pages/payment/pilih-metode.html'
    }))
    box.querySelectorAll('[data-batal]').forEach((x) => (x.onclick = async () => {
      if (!confirm('Batalkan pemesanan ini? Jadwal akan dilepas.')) return
      try { await cancelBooking(x.dataset.batal); toast('Pemesanan dibatalkan'); muat() } catch (e) { toast(e.message) }
    }))
  } catch (e) { box.innerHTML = `<p class="kosong">${esc(e.message)}</p>` }
}
muat()
