import { api } from '/js/services/api.js'
export const jadwalSaya = () => api('/psikolog/jadwal')
export const riwayatSaya = () => api('/psikolog/riwayat')
export const getBookingPsikolog = (id) => api(`/psikolog/booking/${id}`)
export const simpanHasil = (id, d) => api(`/psikolog/booking/${id}/hasil`, { method: 'PUT', body: d })
export const getProfil = () => api('/psikolog/profil')
export const saveProfil = (d) => api('/psikolog/profil', { method: 'PUT', body: d })
