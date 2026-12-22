import { api } from '/js/services/api.js'

const j = (method, body) => ({ method, body })
export const ringkasan = () => api('/admin/ringkasan')
export const daftarBooking = (status = '') => api('/admin/booking' + (status ? `?status=${status}` : ''))
export const verifikasi = (id, aksi) => api(`/admin/booking/${id}`, j('PUT', { aksi }))
export const petaRuang = (tanggal) => api(`/admin/peta-ruang?tanggal=${tanggal}`)

export const daftarPasien = () => api('/admin/pasien')

export const daftarPsikolog = () => api('/admin/psikolog')
export const tambahPsikolog = (d) => api('/admin/psikolog', j('POST', d))
export const ubahPsikolog = (id, d) => api(`/admin/psikolog/${id}`, j('PUT', d))
export const hapusPsikolog = (id) => api(`/admin/psikolog/${id}`, { method: 'DELETE' })

export const daftarRuang = () => api('/admin/ruang')
export const tambahRuang = (d) => api('/admin/ruang', j('POST', d))
export const ubahRuang = (id, d) => api(`/admin/ruang/${id}`, j('PUT', d))
export const hapusRuang = (id) => api(`/admin/ruang/${id}`, { method: 'DELETE' })
