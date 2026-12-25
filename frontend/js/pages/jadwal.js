import { getJadwal } from '/js/features/jadwal.js'
import { setDraft, resetDraft } from '/js/store/booking-store.js'
import { HARI, BULAN, isoLokal, toast, esc, KATEGORI, rupiah, durasiLabel } from '/js/utils/format.js'

const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0)
let mulai = new Date(hariIni)
let dipilih = 0
let durasi = 30
const HARGA30 = 500000
const PILIHAN = [30, 60, 90]

const tanggalDipilih = () => { const d = new Date(mulai); d.setDate(d.getDate() + dipilih); return d }

function gambarTanggal() {
  const el = document.getElementById('pills'); el.innerHTML = ''
  for (let i = 0; i < 3; i++) {
    const d = new Date(mulai); d.setDate(d.getDate() + i)
    const b = document.createElement('button')
    b.className = 'date-pill' + (i === dipilih ? ' active' : '')
    b.innerHTML = `${HARI[d.getDay()]}<br>${BULAN[d.getMonth()].slice(0, 3)}<br>${d.getDate()}<br>${d.getFullYear()}`
    b.onclick = () => { dipilih = i; gambarTanggal(); muat() }
    el.append(b)
  }
}

function gambarDurasi() {
  const el = document.getElementById('durasi')
  el.innerHTML = PILIHAN.map((m) => `<button class="chip ${m === durasi ? 'aktif' : ''}" data-d="${m}">${durasiLabel(m)}</button>`).join('')
  el.querySelectorAll('.chip').forEach((c) => (c.onclick = () => { durasi = Number(c.dataset.d); gambarDurasi(); muat() }))
  document.getElementById('harga').innerHTML = `Biaya: <b>${rupiah((durasi / 30) * HARGA30)}</b> (${rupiah(HARGA30)} per 30 menit)`
}

async function muat() {
  const iso = isoLokal(tanggalDipilih())
  const box = document.getElementById('daftar'); box.innerHTML = '<p class="legend">Memuat jadwal...</p>'
  try {
    const data = await getJadwal(iso, durasi)
    document.getElementById('kat').innerHTML = `Kategori kamu: <b>${KATEGORI[data.kategori]}</b>. Psikolog dan ruang dipilihkan otomatis sesuai usia.`
    if (!data.psikolog.length) { box.innerHTML = '<p class="kosong" style="margin-top:30px">Psikolog untuk kategori kamu tidak praktik di hari ini.</p>'; return }
    box.innerHTML = data.psikolog.map((p) => `
      <div class="psi"><h3>${esc(p.nama)}</h3><small>${esc(p.spesialisasi || 'Psikolog')}</small>
        <div class="chips">${p.slot.map((s) => `<button class="chip" ${s.tersedia ? '' : 'disabled'} title="${s.tersedia ? s.ruang : s.alasan}"
          data-p="${p.psikologId}" data-n="${esc(p.nama)}" data-m="${s.jamMulai}" data-s="${s.jamSelesai}" data-r="${esc(s.ruang || '')}">${s.jamMulai.replace(':', '.')}</button>`).join('')}</div>
      </div>`).join('')
    box.querySelectorAll('.chip:not(:disabled)').forEach((c) => (c.onclick = () => {
      resetDraft()
      setDraft({
        bookingId: null, psikologId: Number(c.dataset.p), psikolog: c.dataset.n, tanggal: iso,
        jamMulai: c.dataset.m, jamSelesai: c.dataset.s, durasi, ruang: c.dataset.r, kategori: data.kategori,
        layanan: data.layanan.nama, hargaSatuan: data.layanan.hargaPer30Menit, harga: data.harga,
      })
      location.href = '/pages/orders/ringkasan.html'
    }))
  } catch (e) {
    if (/Lengkapi/.test(e.message)) { toast(e.message); setTimeout(() => (location.href = '/pages/onboarding/lengkapi-data.html'), 1200) }
    else box.innerHTML = `<p class="kosong">${esc(e.message)}</p>`
  }
}

document.getElementById('prev').onclick = () => { if (mulai > hariIni) { mulai.setDate(mulai.getDate() - 1); gambarTanggal(); muat() } }
document.getElementById('next').onclick = () => { mulai.setDate(mulai.getDate() + 1); gambarTanggal(); muat() }
gambarTanggal(); gambarDurasi(); muat()
