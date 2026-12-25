// Muncul saat ada versi baru service worker
export function initUpdateToast() {
  if (!('serviceWorker' in navigator)) return
  navigator.serviceWorker.getRegistration().then((reg) => {
    if (!reg) return
    const show = (worker) => {
      const t = document.createElement('div')
      t.className = 'update-toast'
      t.innerHTML = 'Versi baru tersedia <button>Muat ulang</button>'
      t.querySelector('button').onclick = () => worker.postMessage('SKIP_WAITING')
      document.body.append(t)
    }
    if (reg.waiting) show(reg.waiting)
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing
      nw?.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) show(nw)
      })
    })
  })
  // Muat ulang hanya saat PEMBARUAN (sudah ada service worker sebelumnya), bukan saat instalasi pertama,
  // supaya isi form yang sedang diketik tidak hilang.
  const sudahAdaSW = !!navigator.serviceWorker.controller
  let reloaded = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!sudahAdaSW || reloaded) return
    reloaded = true; location.reload()
  })
}
