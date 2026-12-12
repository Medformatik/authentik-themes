import { bindExport } from '../../../builder/export.js'
import { createTheme } from '../theme.js'

const assets = __ASSETS__
const get = (id) => document.getElementById(id)
const form = get('options')
const seed = get('seed')
const picker = get('picker')
const frame = get('preview').contentDocument
const screens = [...document.querySelectorAll('[data-screen]')]
const accents = {
  Blue: '#0088ff',
  Indigo: '#5856d6',
  Purple: '#af52de',
  Pink: '#ff2d55',
  Orange: '#ff7900',
  Green: '#28a745',
  Teal: '#008b89',
}
const publish = bindExport({
  download: get('download'),
  copy: get('copy'),
  manual: get('manual'),
  status: get('status'),
  filename: 'liquid-glass.css',
})
let current = 'flow'
let dark = false
document.querySelector('.mark').style.setProperty('--art', assets.light)

// Only sample content is rendered here. The iframe has no network or sign-in behavior.
const layout = frame.head.appendChild(frame.createElement('style'))
layout.textContent = `
  * { box-sizing:border-box }
  html { color-scheme:light }
  html[data-theme=dark] { color-scheme:dark }
  body { margin:0; min-height:100vh; display:grid; align-items:center; overflow-wrap:anywhere; }
  body::before { content:""; position:fixed; inset:0; z-index:-1; }
  ak-flow-executor { display:block; padding:1rem }
  .pf-c-login__main { margin:auto; max-width:var(--ak-c-login--MaxWidth); padding-inline:var(--ak-c-login--spacer); }
  .brand { font:600 1rem/1.3 var(--lg-type); color:var(--lg-link); margin-bottom:1.5rem }
  h2 { font:700 clamp(1.625rem,5vw,2rem)/1.13 var(--lg-type); letter-spacing:-.012em; margin:0 0 1.5rem }
  label { display:block; padding:0 .125rem .5rem }
  .pf-c-form-control { display:flex; align-items:center; margin-bottom:1.25rem }
  .pf-c-login button { width:100% }
  p { color:var(--lg-muted); font:var(--lg-support); text-align:center; margin:1.25rem 0 0 }
  b { font-weight:500; color:var(--lg-link) }
  .bar { background:var(--lg-material); backdrop-filter:var(--lg-filter); padding:1rem; font:var(--lg-title); display:flex; flex-wrap:wrap; justify-content:space-between; gap:.5rem }
  .bar span { color:var(--lg-link); font:var(--lg-label) }
  ak-interface-user, ak-interface-admin { display:block; align-self:stretch }
  .pf-c-card { padding:1.25rem; margin:clamp(1rem,6vw,4rem) auto; width:min(30rem,100% - 2rem) }
  table { margin-top:1.25rem; width:100%; text-align:left; border-collapse:collapse }
  td,th { padding:.625rem .5rem }
  .pf-c-label { padding:.25rem .5rem }
`
const style = frame.head.appendChild(frame.createElement('style'))
function update() {
  const options = {
    seed: seed.value,
    tint: Number(get('tint').value),
    backdrop: get('backdrop').checked,
  }
  get('density').value = options.tint === 100 ? 'Solid' : options.tint + '%'
  for (const button of screens) {
    const id = button.dataset.screen
    options[id] = get(id).checked
    button.disabled = !options[id]
  }
  get('backdrop').disabled = !options.flow
  if (!options[current]) current = screens.find((button) => !button.disabled)?.dataset.screen
  for (const button of screens)
    button.setAttribute('aria-pressed', String(current === button.dataset.screen))
  for (const name of ['light', 'dark'])
    get(name).setAttribute('aria-pressed', String((name === 'dark') === dark))
  const valid = /^#[\da-f]{6}$/i.test(options.seed)
  seed.setAttribute('aria-invalid', String(!valid))
  if (valid) picker.value = options.seed
  for (const button of get('swatches').children)
    button.setAttribute('aria-pressed', String(button.value === options.seed.toLowerCase()))
  const message = !current
    ? 'Select at least one interface.'
    : !valid
      ? 'Enter a six-digit hex color, such as #0088ff.'
      : ''
  get('error').textContent = message
  if (message) {
    publish('')
    frame.body.replaceChildren()
    style.textContent = ''
    return
  }
  const css = createTheme(options, assets)
  publish(css)
  frame.documentElement.dataset.theme = dark ? 'dark' : 'light'
  style.textContent = css
  if (frame.body.dataset.screen !== current || !frame.body.firstChild) {
    frame.body.replaceChildren(get(current + '-sample').content.cloneNode(true))
    frame.body.dataset.screen = current
  }
}
for (const [name, value] of Object.entries(accents)) {
  const button = document.createElement('button')
  button.type = 'button'
  button.setAttribute('aria-label', name)
  button.value = value
  button.style.setProperty('--swatch', value)
  button.addEventListener('click', () => {
    seed.value = value
    update()
  })
  get('swatches').append(button)
}
form.addEventListener('submit', (e) => e.preventDefault())
form.addEventListener('input', (e) => {
  if (e.target === picker) seed.value = picker.value
  update()
})
for (const button of screens)
  button.addEventListener('click', () => {
    current = button.dataset.screen
    update()
  })
for (const name of ['light', 'dark'])
  get(name).addEventListener('click', () => {
    dark = name === 'dark'
    update()
  })
get('reset').addEventListener('click', () => {
  form.reset()
  dark = false
  current = 'flow'
  update()
})
update()
