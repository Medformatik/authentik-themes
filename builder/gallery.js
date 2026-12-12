const get = (id) => document.getElementById(id)

export function comparison(themes, customize) {
  const { screens, sources } = JSON.parse(get('images').textContent)
  const capture = get('capture')
  const shot = get('shot')
  for (const [key, label] of Object.entries(screens)) capture.add(new Option(label, key))
  let active, original
  function display(theme) {
    active = theme
    const id = theme?.id ?? original.authentik
    const name = theme?.name ?? 'Original'
    const title =
      name + ' · ' + screens[capture.value] + ' · authentik ' + (theme ?? original).authentik
    for (const button of get('comparison').children)
      button.setAttribute('aria-pressed', String(id === button.value))
    get('description').textContent = title
    get('customize').hidden = !theme
    shot.alt = title
    shot.src = sources[id][capture.value]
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
  get('customize').onclick = () => customize(active)
  get('enlarge').onclick = () => {
    get('large').src = shot.src
    get('large').alt = shot.alt
    get('zoom').showModal()
  }
  return (theme) => {
    original = theme
    get('comparison').replaceChildren()
    for (const design of [null, ...themes]) {
      const button = document.createElement('button')
      button.value = design?.id ?? theme.authentik
      button.textContent = design?.name ?? 'Original'
      button.onclick = () => display(design)
      get('comparison').append(button)
    }
    display(theme)
  }
}
