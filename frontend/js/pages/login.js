import { login, saveSession, isLoggedIn, getRole, homeUrl } from '/js/features/auth.js'
import { toast } from '/js/utils/format.js'

if (isLoggedIn()) location.replace(homeUrl(getRole()))
if (new URLSearchParams(location.search).get('sesi') === 'habis') toast('Sesi berakhir atau tidak dikenali server. Silakan login lagi.')

document.getElementById('form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value
  if (!email || !password) return toast('Email dan password wajib diisi')
  if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Format email tidak valid')
  try {
    const r = await login(email, password)
    saveSession(r.token, r.role)
    // pasien baru yang belum melengkapi data diri -> ke halaman Lengkapi Data
    location.href = r.role === 'pasien' && !r.profilLengkap ? '/pages/onboarding/lengkapi-data.html' : homeUrl(r.role)
  } catch (err) { toast(err.message) }
})
