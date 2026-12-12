import { bindExport, downloadCSS } from './export.js'
import { icon } from './icons.js'
import { preview } from './preview.js'
import { fragment, initialState, interfaces, screens, site, validColor } from './state.js'
import { comparison } from './gallery.js'

const get = (id) => document.getElementById(id)
const all = (selector) => document.querySelectorAll(selector)
const pressed = (element, value) => element.setAttribute('aria-pressed', String(value))
const colors = {
  'liquid-glass': {
    Blue: '#0088ff',
    Indigo: '#5856d6',
    Purple: '#af52de',
    Pink: '#ff2d55',
    Orange: '#ff7900',
    Green: '#28a745',
    Teal: '#008b89',
  },
  'material-you': {
    Violet: '#6750a4',
    Blue: '#275f9f',
    Purple: '#9848a2',
    Rose: '#b6345c',
    Clay: '#904b36',
    Green: '#3d6934',
    Teal: '#006a60',
  },
}

export function mount(themes, offline) {
  const file = location.pathname.split('/').pop()
  function defaults(filename, hash) {
    const state = initialState(themes, filename, hash)
    // Direct theme and gallery links adapt to the viewport. Shared configurations
    // include a screen and retain their original device, even on a narrow phone.
    const params = new URLSearchParams(hash?.slice(1))
    if (!params.has('screen') && !params.has('device'))
      state.mobile = matchMedia('(max-width:505px)').matches
    return state
  }
  let state = defaults(file, location.hash)
  const render = preview(get('preview'))
  const gallery = comparison(themes, (theme, preview) => {
    choose(theme)
    Object.assign(state, preview)
    update()
    navigate('configure')
  })
  const publish = bindExport({
    download: get('download'),
    copy: get('copy'),
    manual: get('manual'),
    status: get('status'),
    filename: () => state.theme.id + '.css',
  })
  for (const element of all('[data-icon]'))
    element.insertAdjacentHTML('afterbegin', icon(element.dataset.icon))
  for (const theme of themes) {
    const button = document.createElement('button')
    button.dataset.design = theme.id
    const art = document.createElement('span')
    if (theme.assets.light) art.style.backgroundImage = theme.assets.light
    art.innerHTML = '<i></i>' + icon('check')
    button.append(art, theme.name)
    button.onclick = () => choose(theme)
    get('themes').append(button)
  }
  function choose(theme) {
    if (theme === state.theme) return
    if (!validColor(state.seed) || state.seed.toLowerCase() === state.theme.generator.defaultSeed)
      state.seed = theme.generator.defaultSeed
    state.theme = theme
    state.tint ??= theme.generator.defaultTint
    sync()
  }
  function sync() {
    const { theme } = state
    for (const button of get('themes').children) pressed(button, button.dataset.design === theme.id)
    get('glass').hidden = theme.generator.defaultTint === undefined
    get('material').hidden = !theme.assets.font
    get('art').textContent = theme.assets.light ? 'Tide wallpaper' : 'Tonal background'
    get('offline').hidden = offline
    get('offline').href = theme.builder
    get('swatches').replaceChildren()
    for (const [name, value] of Object.entries(
      colors[theme.id] ?? { Default: theme.generator.defaultSeed },
    )) {
      const button = document.createElement('button')
      button.style.setProperty('--swatch', value)
      button.setAttribute('aria-label', name)
      button.title = name
      button.dataset.color = value
      button.innerHTML = icon('check')
      button.onclick = () => {
        state.seed = value
        update()
      }
      get('swatches').append(button)
    }
    get('tint').value = state.tint ?? 0
    for (const key of [...interfaces, 'font', 'backdrop']) get(key).checked = state[key]
    update()
  }
  // The chosen preview never silently changes which surfaces are exported.
  let urlTimer
  function reflectURL() {
    clearTimeout(urlTimer)
    if (!validColor(state.seed) || !interfaces.some((key) => state[key])) return
    // Color pickers and sliders can exceed the browser's history update rate.
    urlTimer = setTimeout(() => {
      if (location.hash !== fragment(state)) history.replaceState(null, '', fragment(state))
    }, 140)
  }
  function update() {
    const { theme, seed, screen, dark, mobile, tint } = state
    const valid = validColor(seed)
    if (get('seed').value !== seed) get('seed').value = seed
    get('seed').setAttribute('aria-invalid', String(!valid))
    if (valid) get('picker').value = seed
    for (const button of get('swatches').children)
      pressed(button, button.dataset.color === seed.toLowerCase())
    get('density').value = tint === 100 ? 'Solid' : tint + '%'
    const selected = interfaces.some((key) => state[key])
    const error = !valid
      ? 'Enter # followed by six hex digits.'
      : !selected
        ? 'Select at least one interface.'
        : ''
    get('problem').textContent = error
    get('share').disabled = Boolean(error)
    const flow = screens[screen] === 'flow'
    get('stages').hidden = !flow
    for (const button of all('[data-stage]')) pressed(button, button.dataset.stage === screen)
    for (const button of all('[data-screen]'))
      pressed(button, button.dataset.screen === (flow ? 'flow' : screen))
    for (const [id, value] of Object.entries({ dark, light: !dark, mobile, desktop: !mobile }))
      pressed(get(id), value)
    const target = screens[screen]
    const included = state[target]
    get('note').textContent = !included
      ? 'Excluded from export'
      : flow && !state.backdrop
        ? 'Brand background omitted'
        : 'authentik ' + theme.authentik
    get('note').classList.toggle('warn', !included)
    reflectURL()
    if (!valid) {
      publish('')
      return
    }
    const css = selected ? theme.generator.createTheme(state, theme.assets) : ''
    publish(css)
    render(
      state,
      included ? css : theme.generator.createTheme({ ...state, [target]: true }, theme.assets),
    )
    if (theme.assets.font) {
      const palette = theme.generator.scheme(seed, dark)
      get('palette').replaceChildren(
        ...[
          'primary',
          'secondary',
          'tertiary',
          'primary-container',
          'secondary-container',
          'tertiary-container',
        ].map((role) => {
          const chip = document.createElement('span')
          chip.title = role + ' ' + palette[role]
          chip.style.background = palette[role]
          return chip
        }),
      )
    }
  }
  for (const key of [...interfaces, 'font', 'backdrop'])
    get(key).onchange = () => {
      state[key] = get(key).checked
      update()
    }
  for (const key of ['seed', 'picker', 'tint'])
    get(key).oninput = () => {
      if (key === 'tint') state.tint = Number(get(key).value)
      else state.seed = get(key).value
      update()
    }
  for (const button of all('[data-screen],[data-stage]'))
    button.onclick = () => {
      state.screen = button.dataset.stage ?? button.dataset.screen
      update()
    }
  for (const id of ['dark', 'light', 'mobile', 'desktop'])
    get(id).onclick = () => {
      if (id === 'dark' || id === 'light') state.dark = id === 'dark'
      else state.mobile = id === 'mobile'
      update()
    }
  get('reset').onclick = () => {
    state = defaults(state.theme.builder)
    sync()
  }
  function expand(value) {
    get('workshop').classList.toggle('expanded', value)
    document.body.classList.toggle('locked', value)
    document.querySelector('.mast').inert = value
    document.querySelector('aside').inert = value
    const label = value ? 'Exit expanded preview' : 'Expand preview'
    get('expand').title = label
    get('expand').setAttribute('aria-label', label)
    get('expand').innerHTML = icon(value ? 'close' : 'expand')
  }
  get('expand').onclick = () => expand(!get('workshop').classList.contains('expanded'))
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) expand(false)
  })
  get('share').onclick = () => {
    get('url').value = site + fragment(state)
    get('link-status').textContent = ''
    get('share-dialog').showModal()
    get('url').select()
  }
  get('copy-link').onclick = async () => {
    try {
      await navigator.clipboard.writeText(get('url').value)
      get('link-status').textContent = 'Link copied'
    } catch {
      get('url').select()
      get('link-status').textContent = 'Copy the selected link.'
    }
  }
  for (const close of all('[data-close]')) close.onclick = () => close.closest('dialog').close()
  function install(theme) {
    get('compatibility').textContent =
      theme.name + ' ' + theme.version + ' · Tested with authentik ' + theme.authentik
    get('snippet').textContent =
      '/* ' + theme.name + ' for authentik ' + theme.authentik + ' */\n:root:has(…) { … }'
    get('presets').replaceChildren()
    for (const [file, targets] of Object.entries(theme.presets)) {
      const link = document.createElement('a')
      link.innerHTML = icon('download')
      link.append(
        targets.length === 3
          ? 'All interfaces'
          : targets.includes('user')
            ? 'Flows and personal pages'
            : 'Admin only',
      )
      link.href = file
      link.download = file
      if (offline)
        link.onclick = (e) => {
          e.preventDefault()
          const options = Object.fromEntries(interfaces.map((key) => [key, targets.includes(key)]))
          downloadCSS(file, theme.generator.createTheme(options, theme.assets))
        }
      get('presets').append(link)
    }
  }
  function navigate(page) {
    state.page = page
    for (const button of all('[data-page]')) {
      const show = button.dataset.page === page
      get(button.dataset.page).hidden = !show
      if (show) {
        button.setAttribute('aria-current', 'page')
        document.title = 'authentik themes · ' + button.textContent
      } else button.removeAttribute('aria-current')
    }
    if (page === 'gallery') gallery(state.theme, state)
    if (page === 'install') install(state.theme)
    reflectURL()
    window.scrollTo(0, 0)
  }
  for (const button of all('[data-page]')) button.onclick = () => navigate(button.dataset.page)
  window.onhashchange = () => {
    state = defaults(file, location.hash)
    sync()
    navigate(state.page)
  }
  sync()
  navigate(state.page)
}
