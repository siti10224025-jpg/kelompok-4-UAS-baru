// Header biru + logo + hamburger. Isi menu mengikuti peran (pasien / admin / psikolog).
import { getRole, homeUrl, logout } from '/js/features/auth.js'

const MENU = {
  pasien: [
    ['/pages/home/beranda.html', 'Beranda'],
    ['/pages/schedule/jadwal.html', 'Jadwal'],
    ['/pages/packages/paket.html', 'Paket'],
    ['/pages/orders/pesanan.html', 'Kelola Pemesanan'],
    ['/pages/invoice/invoice.html', 'Invoice'],
  ],
  admin: [
    ['/pages/admin/dashboard.html', 'Dashboard'],
    ['/pages/admin/pemesanan.html', 'Pemesanan & Verifikasi'],
    ['/pages/admin/peta-ruang.html', 'Peta Ruang'],
    ['/pages/admin/pasien.html', 'Data Pasien'],
    ['/pages/admin/psikolog.html', 'Psikolog & Jadwal'],
    ['/pages/admin/ruang.html', 'Ruang Konseling'],
  ],
  psikolog: [
    ['/pages/psikolog/jadwal.html', 'Jadwal Konseling'],
    ['/pages/psikolog/profil.html', 'Profil Saya'],
  ],
}

// Admin tidak memakai menu hamburger: halaman Dashboard sudah menjadi pusat semua menu.
// Header admin cukup berisi logo, tombol kembali ke Dashboard (di halaman lain), dan Keluar.
function renderHeaderAdmin() {
  const diDashboard = location.pathname === '/pages/admin/dashboard.html'
  const el = document.createElement('div')
  el.innerHTML = `
    <header class="app-header">
      <a href="${homeUrl('admin')}"><img src="/img/logo.png" alt="Konseling Psikolog"></a>
      <div class="header-aksi">
        ${diDashboard ? '' : '<a class="header-kembali" href="/pages/admin/dashboard.html">&lsaquo; Dashboard</a>'}
        <button class="header-keluar" type="button">Keluar</button>
      </div>
    </header>`
  const shell = document.querySelector('.shell')
  shell.prepend(...el.children)
  shell.querySelector('.header-keluar').addEventListener('click', logout)
}

export function renderHeader() {
  const role = getRole()
  if (role === 'admin') return renderHeaderAdmin()
  const el = document.createElement('div')
  el.innerHTML = `
    <header class="app-header">
      <a href="${homeUrl(role)}"><img src="/img/logo.png" alt="Konseling Psikolog"></a>
      <button class="hamburger" aria-label="Menu"><i></i><i></i><i></i></button>
    </header>
    <nav class="menu" hidden>
      ${(MENU[role] || []).map(([h, t]) => `<a href="${h}" class="${location.pathname === h ? 'aktif' : ''}">${t}</a>`).join('')}
      <button class="keluar" type="button">Keluar</button>
    </nav>`
  const shell = document.querySelector('.shell')
  shell.prepend(...el.children)
  const menu = shell.querySelector('.menu')
  shell.querySelector('.hamburger').addEventListener('click', () => (menu.hidden = !menu.hidden))
  menu.querySelector('.keluar').addEventListener('click', logout)
}
