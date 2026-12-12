import { createTheme, scheme } from './theme.js'

const assets = __ASSETS__
const $ = (id) => document.getElementById(id)
const presets = document.querySelectorAll('[data-seed]')
let css = ''
let dark = false
let sample = 'flow'
const samples = document.querySelectorAll('[data-show]')

// Keep the sample in sync with the same assets shipped in the stylesheet.
const decoration = document.createElement('style')
decoration.textContent = assets.backdrop.replaceAll(
  'body:has(ak-flow-executor)::before',
  '#preview.arcs',
)
document.head.append(decoration)
const roboto = new FontFace('AKMaterialRoboto', 'url(data:font/woff2;base64,' + assets.font + ')', {
  weight: '100 900',
})
document.fonts.add(roboto)

function refresh() {
  const seed = $('seed').value.trim().toLowerCase()
  const valid = /^#[a-f0-9]{6}$/.test(seed)
  const surfaces = { flow: $('flow').checked, user: $('user').checked, admin: $('admin').checked }
  const selected = Object.keys(surfaces).filter((name) => surfaces[name])
  if (!surfaces[sample]) sample = selected[0] ?? 'flow'
  $('no-surface').hidden = selected.length !== 0
  $('backdrop').disabled = !surfaces.flow
  for (const button of samples) {
    const name = button.dataset.show
    button.disabled = !surfaces[name]
    button.setAttribute('aria-pressed', String(name === sample && surfaces[name]))
    $(name + '-sample').hidden = name !== sample || !surfaces[name]
  }
  $('error').hidden = valid
  $('seed').setAttribute('aria-invalid', String(!valid))
  $('download').disabled = $('copy').disabled = !valid || !selected.length
  $('manual').hidden = true
  $('manual').value = ''
  $('status').textContent = ''
  for (const button of presets)
    button.setAttribute('aria-pressed', String(seed === button.dataset.seed))
  css = ''
  $('size').textContent = ''
  $('preview').hidden = !valid || !selected.length
  if ($('preview').hidden) return
  const font = $('font').checked
  const backdrop = $('backdrop').checked
  $('picker').value = seed
  css = createTheme({ seed, font, backdrop, ...surfaces }, assets)
  $('size').textContent = (new Blob([css]).size / 1024).toFixed(1) + ' KB'
  $('preview').classList.toggle('arcs', backdrop && sample === 'flow')
  $('preview').classList.toggle('system', !font)
  $('light').setAttribute('aria-pressed', String(!dark))
  $('dark').setAttribute('aria-pressed', String(dark))
  $('preview').style.colorScheme = dark ? 'dark' : 'light'
  for (const [role, value] of Object.entries(scheme(seed, dark))) {
    $('preview').style.setProperty('--m3-' + role, value)
  }
  $('preview').setAttribute(
    'aria-label',
    (dark ? 'Dark' : 'Light') + ' sample ' + sample + ' for ' + seed,
  )
}

function choose(seed) {
  $('seed').value = seed
  refresh()
}

for (const button of presets) {
  button.style.setProperty('--seed', button.dataset.seed)
  button.addEventListener('click', () => choose(button.dataset.seed))
}
$('picker').addEventListener('input', (event) => choose(event.target.value))
for (const id of ['seed', 'font', 'backdrop', 'flow', 'user', 'admin'])
  $(id).addEventListener('input', () => {
    if (['flow', 'user', 'admin'].includes(id) && $(id).checked) sample = id
    refresh()
  })
for (const button of samples)
  button.addEventListener('click', () => {
    sample = button.dataset.show
    refresh()
  })
for (const mode of ['light', 'dark'])
  $(mode).addEventListener('click', () => {
    dark = mode === 'dark'
    refresh()
  })
$('download').addEventListener('click', () => {
  const link = document.createElement('a')
  link.download = 'material-you.css'
  link.href = URL.createObjectURL(new Blob([css], { type: 'text/css' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
})
$('copy').addEventListener('click', async () => {
  const requested = css
  try {
    await navigator.clipboard.writeText(requested)
    if (css === requested) $('status').textContent = 'CSS copied'
  } catch {
    if (css !== requested) return
    $('status').textContent = 'Copy the selected CSS below.'
    $('manual').value = css
    $('manual').hidden = false
    $('manual').focus()
    $('manual').select()
  }
})
refresh()
