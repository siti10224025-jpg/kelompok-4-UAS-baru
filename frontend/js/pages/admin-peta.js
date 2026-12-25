import { petaRuang } from '/js/features/admin.js'
import { isoLokal, toast, esc, KATEGORI } from '/js/utils/format.js'

const tgl = document.getElementById('tgl')
tgl.value = isoLokal(new Date())

async function muat() {
  try {
    const d = await petaRuang(tgl.value)
    if (!d.jam.length) { document.getElementById('peta').innerHTML = '<p class="kosong">Tidak ada psikolog yang praktik di hari ini.</p>'; return }
    document.getElementById('peta').innerHTML = `<table class="peta"><thead><tr><th class="ruang">Ruang</th>${d.jam.map((j) => `<th>${j.replace(':', '.')}</th>`).join('')}</tr></thead><tbody>
      ${d.ruang.map((r) => `<tr><td class="ruang">${esc(r.nama)}<br><small style="font-weight:400">${KATEGORI[r.kategori].split(' (')[0]}${r.aktif ? '' : ' (nonaktif)'}</small></td>
        ${d.jam.map((j) => {
          const b = r.terisi.find((x) => x.jamMulai <= j && j < x.jamSelesai)   // sesi bisa memakai beberapa kolom 30 menit
          if (b) {
            const kelas = ['terkonfirmasi', 'selesai'].includes(b.status) ? 'ok' : ''
            return b.jamMulai === j
              ? `<td class="isi ${kelas}"><b>${esc(b.pasien.nama)}</b><br><small>${esc(b.psikolog.split(',')[0])} &middot; ${b.durasi}m</small></td>`
              : `<td class="isi ${kelas}"><small>&#8627;</small></td>`
          }
          return r.aktif ? '<td>-</td>' : '<td class="mati">x</td>'
        }).join('')}</tr>`).join('')}
      </tbody></table><p class="legend" style="margin-top:8px"><span style="color:#2a7a4d">Hijau</span> = terkonfirmasi, <span style="color:#2f6fa0">biru</span> = menunggu verifikasi.</p>`
    document.querySelector('.peta td.isi')?.scrollIntoView({ inline: 'center', block: 'nearest' })   // gulir ke jam yang terisi
  } catch (e) { toast(e.message) }
}
const geser = (n) => { const [y, m, d] = tgl.value.split('-').map(Number); const t = new Date(y, m - 1, d + n); tgl.value = isoLokal(t); muat() }
document.getElementById('prev').onclick = () => geser(-1)
document.getElementById('next').onclick = () => geser(1)
tgl.onchange = muat
muat()
