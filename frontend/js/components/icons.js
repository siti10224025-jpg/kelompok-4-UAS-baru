// Ikon SVG sederhana (garis). Pakai: ICON.user, ICON.mail, ...
const s = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
export const ICON = {
  user: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
  mail: s('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  lock: s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  home: s('<path d="M3 11 12 3l9 8v10H3z"/>'),
  calendar: s('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  door: s('<rect x="5" y="3" width="14" height="18"/><circle cx="15" cy="12" r="1"/>'),
  phone: s('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  id: s('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M14 10h4M14 14h4M6 16c0-2 6-2 6 0"/>'),
  pin: s('<path d="M12 22s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>'),
  cake: s('<rect x="4" y="11" width="16" height="9"/><path d="M4 15c3 2 5-2 8 0s5 2 8 0M12 7v4M12 3v2"/>'),
  info: s('<circle cx="12" cy="12" r="9" stroke="#2f6fd0"/><path d="M12 11v6M12 7.5v.5" stroke="#2f6fd0"/>'),
}
