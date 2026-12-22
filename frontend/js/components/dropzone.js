export function dropzone(el, onFile) {
  el.classList.add('dropzone')
  el.innerHTML = '<div style="font-size:26px">&#8679;</div><b>Klik untuk upload</b><small>JPG, PNG maks. 5MB</small><input type="file" accept="image/png,image/jpeg" hidden>'
  const input = el.querySelector('input')
  el.onclick = () => input.click()
  input.onchange = () => {
    const f = input.files[0]
    if (!f) return
    if (f.size > 5 * 1024 * 1024) return alert('Maksimal 5MB')
    el.classList.add('ada'); el.querySelector('b').textContent = f.name
    onFile(f)
  }
}
