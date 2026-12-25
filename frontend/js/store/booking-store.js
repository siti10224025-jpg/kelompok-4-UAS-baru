// Draft pemesanan yang dibawa antar halaman: Jadwal -> Ringkasan -> Bayar -> Konfirmasi (sessionStorage)
const KEY = 'draft-booking'
export const getDraft = () => JSON.parse(sessionStorage.getItem(KEY) || '{}')
export const setDraft = (patch) => sessionStorage.setItem(KEY, JSON.stringify({ ...getDraft(), ...patch }))
export const resetDraft = () => sessionStorage.removeItem(KEY)
