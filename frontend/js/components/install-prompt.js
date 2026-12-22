export function initInstallPrompt(selector) {
  let evt = null
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); evt = e
    const btn = document.createElement('button')
    btn.className = 'install-btn'; btn.textContent = 'Pasang aplikasi ke layar utama'
    btn.onclick = async () => { await evt.prompt(); evt = null; btn.remove() }
    document.querySelector(selector)?.append(btn)
  })
}
