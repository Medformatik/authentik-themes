import { gallery } from './screens.mjs'

const get = (id) => document.getElementById(id)
const previews = {
  login: 'flow',
  password: 'password',
  mfa: 'mfa',
  error: 'password',
  library: 'apps',
  settings: 'settings',
  admin: 'admin',
  wizard: 'admin',
  diagram: 'admin',
  dashboard: 'admin',
}

export function comparison(themes, customize) {
  const sources = JSON.parse(get('images').textContent)
  const capture = get('capture')
  const shot = get('shot')
  const slider = get('divider')
  const base = get('original')
  const picture = get('picture')
  const compare = get('compare')
  let active,
    original,
    split = false
  for (const [key, [label]] of Object.entries(gallery)) capture.add(new Option(label, key))

  function divide() {
    picture.style.setProperty('--divide', slider.value + '%')
    slider.setAttribute('aria-valuetext', slider.value + '% original')
  }
  slider.oninput = divide
  function comparisonMode() {
    const visible = Boolean(active && split)
    compare.disabled = !active
    compare.setAttribute('aria-pressed', String(visible))
    picture.classList.toggle('split', visible)
    slider.hidden = base.hidden = !visible
    get('legend').hidden = !visible
    if (visible) {
      base.src = sources[active.authentik][capture.value]
      get('legend').textContent = 'Original on the left, ' + active.name + ' on the right'
      divide()
    }
  }
  compare.onclick = () => {
    split = !split
    comparisonMode()
  }
  function display(theme) {
    active = theme
    const id = theme?.id ?? original.authentik
    const [label, , w, h] = gallery[capture.value]
    const version = (theme ?? original).authentik
    const design = theme ? theme.name + ' preset' : 'Original'
    const title = design + ' · ' + label + ' · authentik ' + version
    for (const button of get('comparison').children)
      button.setAttribute('aria-pressed', String(id === button.value))
    get('description').textContent = title
    get('position').textContent = capture.selectedIndex + 1 + ' / ' + capture.length
    get('customize').hidden = !theme
    picture.style.setProperty('--ratio', w / h)
    shot.alt = title
    shot.src = sources[id][capture.value]
    comparisonMode()
  }
  capture.onchange = () => display(active)
  for (const [key, step] of [
    ['previous', -1],
    ['next', 1],
  ])
    get(key).onclick = () => {
      capture.selectedIndex = (capture.selectedIndex + step + capture.length) % capture.length
      display(active)
    }
  get('customize').onclick = () => {
    const [, screen, width, , dark = false] = gallery[capture.value]
    customize(active, { screen: previews[screen], mobile: width < 600, dark })
  }
  const large = get('large')
  function zoom(full) {
    large.classList.toggle('pixels', full)
    get('actual').textContent = full ? 'Fit to window' : 'Actual pixels'
    get('pan').scrollTo(0, 0)
  }
  function enlarge() {
    large.src = shot.src
    large.alt = shot.alt
    get('zoom-title').textContent = shot.alt
    get('zoom').showModal()
    zoom(false)
  }
  get('actual').onclick = large.onclick = () => zoom(!large.classList.contains('pixels'))
  get('enlarge').onclick = get('inspect').onclick = enlarge
  return (theme, state) => {
    original = theme
    get('comparison').replaceChildren()
    for (const design of [null, ...themes]) {
      const button = document.createElement('button')
      button.value = design?.id ?? theme.authentik
      button.textContent = design?.name ?? 'Original'
      button.onclick = () => display(design)
      get('comparison').append(button)
    }
    const match = Object.entries(gallery).filter(([, [, name]]) => previews[name] === state.screen)
    const device = match.filter(([, [, , w]]) => w < 600 === state.mobile)
    const preferred = device.find(([, [, name]]) => name === state.screen) ?? device[0] ?? match[0]
    if (preferred) capture.value = preferred[0]
    display(theme)
  }
}
