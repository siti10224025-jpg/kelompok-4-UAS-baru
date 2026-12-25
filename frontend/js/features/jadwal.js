import { api } from '/js/services/api.js'
export const getJadwal = (tanggal, durasi = 30) => api(`/jadwal?tanggal=${tanggal}&durasi=${durasi}`)
