import { initInstallPrompt } from '/js/components/install-prompt.js'
import { isLoggedIn, getRole, homeUrl } from '/js/features/auth.js'
import { KONTAK } from '/js/config.js'

initInstallPrompt('#landing')

const tombol = document.querySelectorAll('#landing a.btn')   // urutan: Booking, WhatsApp, Maps, Instagram
const [booking, wa, maps, ig] = tombol

// sudah login -> tombol pertama langsung mengantar ke halaman miliknya (bukan ke halaman login)
if (isLoggedIn()) {
  const role = getRole()
  booking.href = homeUrl(role)
  booking.textContent = { admin: 'Ke Dashboard', psikolog: 'Ke Jadwal', pasien: 'Booking' }[role] || 'Booking'
}

// kontak klinik dari js/config.js
if (KONTAK.whatsapp) wa.href = `https://wa.me/${KONTAK.whatsapp}`
if (KONTAK.maps) maps.href = KONTAK.maps
if (KONTAK.instagram) ig.href = KONTAK.instagram
