import { api } from '/js/services/api.js'

export const isLoggedIn = () => !!localStorage.getItem('token')
export const getRole = () => localStorage.getItem('role') || 'pasien'
export const saveSession = (token, role) => { localStorage.setItem('token', token); localStorage.setItem('role', role) }
export const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('role'); sessionStorage.clear(); location.href = '/pages/auth/login.html' }

// halaman utama tiap peran
export const homeUrl = (role) => ({
  admin: '/pages/admin/dashboard.html',
  psikolog: '/pages/psikolog/jadwal.html',
  pasien: '/pages/home/beranda.html',
}[role] || '/index.html')

export const login = (email, password) => api('/auth/login', { method: 'POST', body: { email, password } })
export const register = (data) => api('/auth/register', { method: 'POST', body: data })
