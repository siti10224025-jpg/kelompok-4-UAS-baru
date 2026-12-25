import { daftarRuang, tambahRuang, ubahRuang, hapusRuang } from '/js/features/admin.js'
import { toast, esc, KATEGORI } from '/js/utils/format.js'

const $ = (id) => document.getElementById(id)
let data = []
function reset() { $('form').reset(); $('id').value = ''; $('judulForm').textContent = 'Tambah Ruang' }

async function muat() {
  try {
    data = await daftarRuang()
    $('daftar').innerHTML = data.map((r) => `
      <div class="card"><div class="kepala"><b>${esc(r.nama)}</b><span class="badge ${r.aktif ? 'ok' : 'tolak'}">${r.aktif ? 'Aktif' : 'Nonaktif'}</span></div>
        <dl class="kv"><dt>Kategori</dt><dd><span class="cat ${r.kategori}">${KATEGORI[r.kategori]}</span></dd><dt>Jadwal</dt><dd>${r.jadwalMendatang} pemesanan mendatang</dd></dl>
        <div class="aksi"><button class="btn-kecil" data-u="${r.id}">Ubah</button><button class="btn-kecil bahaya" data-h="${r.id}">Hapus</button></div></div>`).join('')
    $('daftar').querySelectorAll('[data-u]').forEach((b) => (b.onclick = () => {
      const r = data.find((x) => x.id === Number(b.dataset.u))
      $('id').value = r.id; $('nama').value = r.nama; $('kategori').value = r.kategori; $('aktif').checked = r.aktif
      $('judulForm').textContent = 'Ubah Ruang'; scrollTo({ top: 0, behavior: 'smooth' })
    }))
    $('daftar').querySelectorAll('[data-h]').forEach((b) => (b.onclick = async () => {
      if (!confirm('Hapus ruang ini?')) return
      try { await hapusRuang(b.dataset.h); toast('Ruang dihapus'); muat() } catch (e) { toast(e.message) }
    }))
  } catch (e) { toast(e.message) }
}

$('form').onsubmit = async (e) => {
  e.preventDefault()
  const d = { nama: $('nama').value.trim(), kategori: $('kategori').value, aktif: $('aktif').checked }
  if (!d.nama) return toast('Nama ruang wajib diisi')
  try { if ($('id').value) await ubahRuang($('id').value, d); else await tambahRuang(d); reset(); muat() } catch (err) { toast(err.message) }
}
$('batal').onclick = reset
muat()
