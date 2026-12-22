import { api } from '/js/services/api.js'
export const getProfil = () => api('/pasien/saya')
export const saveProfil = (data) => api('/pasien/saya', { method: 'PUT', body: data })
