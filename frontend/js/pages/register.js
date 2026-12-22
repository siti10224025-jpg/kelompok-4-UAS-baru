import { ICON } from '/js/components/icons.js'
import { register, saveSession } from '/js/features/auth.js'
import { toast } from '/js/utils/format.js'

document.querySelectorAll('[data-i]').forEach((el) => el.insertAdjacentHTML('afterbegin', ICON[el.dataset.i]))
const $ = (id) => document.getElementById(id)

$('form').addEventListener('submit', async (e) => {
  e.preventDefault()
  if (!$('nama').value.trim() || !$('email').value.trim() || !$('wa').value.trim() || !$('pw').value) return toast('Semua kolom wajib diisi')
  if (!/^\S+@\S+\.\S+$/.test($('email').value.trim())) return toast('Format email tidak valid')
  const wa = $('wa').value.replace(/[\s\-+]/g, '')
  if (!/^\d{9,15}$/.test(wa)) return toast('No WhatsApp harus 9-15 angka')
  if ($('pw').value.length < 6) return toast('Password minimal 6 karakter')
  if ($('pw').value !== $('pw2').value) return toast('Konfirmasi password tidak sama')
  if (!$('setuju').checked) return toast('Setujui syarat & ketentuan dulu')
  try {
    const r = await register({ nama: $('nama').value.trim(), email: $('email').value.trim(), wa, password: $('pw').value })
    saveSession(r.token, r.role)
    location.href = '/pages/onboarding/lengkapi-data.html'   // langsung lengkapi data diri
  } catch (err) { toast(err.message) }
})
