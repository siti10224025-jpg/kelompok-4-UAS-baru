import { getProfil, saveProfil } from '/js/features/psikolog.js'
import { toast } from '/js/utils/format.js'

const $ = (id) => document.getElementById(id)
getProfil().then((p) => { $('email').value = p.email; $('nama').value = p.nama; $('gelar').value = p.gelar || ''; $('spesialisasi').value = p.spesialisasi || '' }).catch((e) => toast(e.message))
$('form').onsubmit = async (e) => {
  e.preventDefault()
  try { await saveProfil({ nama: $('nama').value.trim(), gelar: $('gelar').value.trim(), spesialisasi: $('spesialisasi').value.trim() }); toast('Profil disimpan') } catch (err) { toast(err.message) }
}
