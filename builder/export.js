export function downloadCSS(filename, css) {
  const link = document.createElement('a')
  link.download = filename
  link.href = URL.createObjectURL(new Blob([css], { type: 'text/css' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}

// The generated file stays local. A delayed clipboard response must not restore stale output.
export function bindExport({ download, copy, manual, status, filename }) {
  let css = ''
  download.addEventListener('click', () => {
    if (!css) return
    downloadCSS(filename(), css)
  })
  copy.addEventListener('click', async () => {
    const requested = css
    if (!requested) return
    try {
      await navigator.clipboard.writeText(requested)
      if (css === requested) status.textContent = 'CSS copied'
    } catch {
      if (css !== requested) return
      status.textContent = 'Copy the selected CSS below.'
      manual.value = css
      manual.hidden = false
      manual.focus()
      manual.select()
    }
  })
  return (value) => {
    css = value
    download.disabled = copy.disabled = !css
    manual.hidden = true
    manual.value = ''
    status.textContent = ''
  }
}
