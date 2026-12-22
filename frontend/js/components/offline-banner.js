// Banner "offline". navigator.onLine sering salah di Windows (Docker/WSL/VPN membuat adapter virtual),
// jadi kita cek sungguhan dengan meminta file kecil dari server sendiri.
export function initOfflineBanner() {
  const bar = document.createElement('div')
  bar.className = 'offline-banner'
  bar.textContent = 'Kamu sedang offline'

  const tampil = (offline) => {
    if (offline) { if (!bar.isConnected) document.body.prepend(bar) }
    else bar.remove()
  }

  async function cek() {
    try {
      const res = await fetch('/manifest.webmanifest?cek=' + Date.now(), { cache: 'no-store' })
      tampil(!res.ok)
    } catch {
      tampil(true)
    }
  }

  addEventListener('online', cek)
  addEventListener('offline', cek)
  // cek hanya jika browser mengaku offline; jika mengaku online, tidak perlu menampilkan apa pun
  if (!navigator.onLine) cek()
}
