import { api } from '/js/services/api.js'

export const createBooking = ({ tanggal, jamMulai, durasi, keluhan }) => api('/booking', { method: 'POST', body: { tanggal, jamMulai, durasi, keluhan } })
export const myBookings = () => api('/booking/saya')
export const getBooking = (id) => api(`/booking/${id}`)
export const cancelBooking = (id) => api(`/booking/${id}`, { method: 'DELETE' })

export function uploadBukti(id, file, metode) {
  const form = new FormData()
  form.append('bukti', file)
  form.append('metode', metode)
  return api(`/booking/${id}/bukti`, { method: 'POST', form })
}
