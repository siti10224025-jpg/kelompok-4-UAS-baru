import { daftarPsikolog, tambahPsikolog, ubahPsikolog, hapusPsikolog } from '/js/features/admin.js'
import { toast, esc, HARI, KATEGORI } from '/js/utils/format.js'

const $ = (id) => document.getElementById(id)
const URUT = [1, 2, 3, 4, 5, 6, 0]
$('hari').innerHTML = URUT.map((h) => `<label><input type="checkbox" value="${h}" ${h >= 1 && h <= 5 ? 'checked' : ''}>${HARI[h].slice(0, 3)}</label>`).join('')
let data = []

function reset() {
  $('form').reset(); $('id').value = ''; $('judulForm').textContent = 'Tambah Psikolog'; $('rowEmail').hidden = false
  $('hari').querySelectorAll('input').forEach((c) => (c.checked = c.value >= 1 && c.value <= 5))
}

async function muat() {
  try {
    data = await daftarPsikolog()
    $('daftar').innerHTML = data.map((p) => `
      <div class="card"><div class="kepala"><b>${esc(p.nama)}${p.gelar ? ', ' + esc(p.gelar) : ''}</b><span class="badge ${p.aktif ? 'ok' : 'tolak'}">${p.aktif ? 'Aktif' : 'Nonaktif'}</span></div>
        <dl class="kv"><dt>Kategori</dt><dd><span class="cat ${p.kategori}">${KATEGORI[p.kategori].split(' (')[0]}</span></dd><dt>Spesialisasi</dt><dd>${esc(p.spesialisasi || '-')}</dd><dt>Hari</dt><dd>${URUT.filter((h) => p.hariPraktik.includes(h)).map((h) => HARI[h].slice(0, 3)).join(', ')}</dd><dt>Jam</dt><dd>${p.jamMulai} - ${p.jamSelesai}</dd><dt>Email</dt><dd>${esc(p.email)}</dd></dl>
        <div class="aksi"><button class="btn-kecil" data-u="${p.id}">Ubah</button><button class="btn-kecil bahaya" data-h="${p.id}">Hapus</button></div></div>`).join('')
    $('daftar').querySelectorAll('[data-u]').forEach((b) => (b.onclick = () => {
      const p = data.find((x) => x.id === Number(b.dataset.u))
      $('id').value = p.id; $('kategori').value = p.kategori; $('nama').value = p.nama; $('gelar').value = p.gelar || ''; $('spesialisasi').value = p.spesialisasi || ''
      $('jamMulai').value = p.jamMulai; $('jamSelesai').value = p.jamSelesai; $('aktif').checked = p.aktif
      $('hari').querySelectorAll('input').forEach((c) => (c.checked = p.hariPraktik.includes(Number(c.value))))
      $('judulForm').textContent = 'Ubah Psikolog'; $('rowEmail').hidden = true; scrollTo({ top: 0, behavior: 'smooth' })
    }))
    $('daftar').querySelectorAll('[data-h]').forEach((b) => (b.onclick = async () => {
      if (!confirm('Hapus psikolog ini?')) return
      try { await hapusPsikolog(b.dataset.h); toast('Psikolog dihapus'); muat() } catch (e) { toast(e.message) }
    }))
  } catch (e) { toast(e.message) }
}

$('form').onsubmit = async (e) => {
  e.preventDefault()
  const d = {
    kategori: $('kategori').value, nama: $('nama').value.trim(), gelar: $('gelar').value.trim(), spesialisasi: $('spesialisasi').value.trim(), email: $('email').value.trim(),
    hariPraktik: [...$('hari').querySelectorAll('input:checked')].map((c) => Number(c.value)),
    jamMulai: $('jamMulai').value, jamSelesai: $('jamSelesai').value, aktif: $('aktif').checked,
  }
  try {
    if ($('id').value) await ubahPsikolog($('id').value, d)
    else { const r = await tambahPsikolog(d); toast(`Psikolog ditambahkan. Password awal: ${r.passwordAwal}`) }
    reset(); muat()
  } catch (err) { toast(err.message) }
}
$('batal').onclick = reset
muat()
