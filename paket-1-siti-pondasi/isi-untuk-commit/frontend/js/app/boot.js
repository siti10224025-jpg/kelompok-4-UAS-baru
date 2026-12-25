// Dipanggil di setiap halaman: boot({ protect: true, header: true, role: 'admin' })
// role bawaan = 'pasien'. Kalau peran tidak cocok, user diarahkan ke halaman miliknya.
import { isLoggedIn, getRole, homeUrl } from '/js/features/auth.js'
import { renderHeader } from '/js/components/header.js'
import { initOfflineBanner } from '/js/components/offline-banner.js'
import { initUpdateToast } from '/js/components/update-toast.js'

export function boot({ protect = false, header = false, role = 'pasien' } = {}) {
  if (protect) {
    if (!isLoggedIn()) return location.replace('/pages/auth/login.html')
    if (getRole() !== role) return location.replace(homeUrl(getRole()))
  }
  if (header) renderHeader()
  initOfflineBanner()
  initUpdateToast()
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
}
