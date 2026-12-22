import { ICON } from '/js/components/icons.js'
import { toast } from '/js/utils/format.js'
document.getElementById('ic-mail').insertAdjacentHTML('afterbegin', ICON.mail)
document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault()
  toast('Jika email terdaftar, tautan reset dikirim')
  setTimeout(() => (location.href = '/pages/auth/login.html'), 1500)
})
