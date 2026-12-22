// Kotak tanggal "Kamis / Mei / 13 / 2026" di halaman Jadwal
export function datePill({ hari, bulan, tanggal, tahun }, active = false) {
  const b = document.createElement('button')
  b.className = 'date-pill' + (active ? ' active' : '')
  b.innerHTML = `<div>${hari}</div><div>${bulan}</div><div>${tanggal}</div><div>${tahun}</div>`
  return b
}
