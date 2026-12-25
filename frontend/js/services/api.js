import { API_URL } from '/js/config.js'

// Semua panggilan ke backend lewat sini. body = objek JSON, form = FormData (upload file)
export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {}
  const token = localStorage.getItem('token')
  if (token) headers.Authorization = 'Bearer ' + token
  let payload
  if (form) payload = form
  else if (body) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body) }

  let res
  try {
    res = await fetch(API_URL + path, { method, headers, body: payload })
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Pastikan backend sudah jalan (npm run dev di folder backend).')
  }
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && token) {           // token kedaluwarsa
    localStorage.removeItem('token'); localStorage.removeItem('role')
    console.warn('Sesi ditolak server (401) pada', path, '-', data.message)
    location.href = '/pages/auth/login.html?sesi=habis'
  }
  if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan')
  return data
}
