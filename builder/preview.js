// The compressed snapshot contains inert trees and deduplicated styles from the
// released frontend. It is embedded in both packages, including the offline file.
async function unpack() {
  const bytes = Uint8Array.from(atob(document.getElementById('layouts').textContent), (c) =>
    c.charCodeAt(0),
  )
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).json()
}

// Keep input appearance without creating a single editable or submittable field.
const layout = `
  html { overflow:hidden; color-scheme:light; background:var(--ak-global--background-color) }
  html[data-theme=dark] { color-scheme:dark }
  ak-preview-form { display:block }
  ak-preview-input,ak-preview-textarea { display:flex !important; align-items:center; overflow:hidden; white-space:nowrap; }
  ak-preview-input[data-hint],ak-preview-textarea[data-hint] { color:var(--ak-global--color--ink--muted) !important; }
  ak-preview-input[type=checkbox] { display:inline-block !important; width:1.05rem; height:1.05rem; background:light-dark(#fff,#3b3b3b); border:1px solid light-dark(#767676,#858585); border-radius:2px; vertical-align:baseline }
  ak-preview-textarea[data-hint] { display:block !important; text-overflow:ellipsis }
  ak-preview-input[type=password] { flex:1; min-width:0 }
  *,*::before,*::after { animation:none !important; transition:none !important; }
`

// Map only element names in selectors to their passive equivalents. This is
// local to the preview. Neither source styles nor the CSS export are changed.
function passive(css) {
  return css.replace(/(^|[\s,>+~(])(input|textarea|form)(?=[\s[.#:>+~),{])/gm, '$1ak-preview-$2')
}
function renderer(frame, data) {
  const doc = frame.contentDocument
  const sheets = []
  function makeSheet(text) {
    const sheet = new frame.contentWindow.CSSStyleSheet()
    sheet.replaceSync(passive(text))
    return sheet
  }
  const theme = makeSheet('')
  const fields = makeSheet(layout)
  const themed = []
  for (const [name, bytes] of Object.entries(data.fonts)) {
    const font = new frame.contentWindow.FontFace(
      name,
      'url(data:font/woff2;base64,' + bytes + ')',
      { weight: name === 'pficon' ? '400' : '900' },
    )
    doc.fonts.add(font)
  }
  function apply(root, ids) {
    root.adoptedStyleSheets = [
      ...ids.map((id) => (sheets[id] ??= makeSheet(data.sheets[id]))),
      theme,
      fields,
    ]
  }
  function restore(node, svg = false) {
    if (typeof node === 'string') return doc.createTextNode(node)
    const [tag, attrs, children, shadow] = node
    const vector = svg || tag === 'svg'
    const el = vector
      ? doc.createElementNS('http://www.w3.org/2000/svg', tag)
      : doc.createElement(tag)
    for (const [key, value] of Object.entries(attrs)) {
      if (key === 'theme') themed.push(el)
      el.setAttribute(
        key,
        key === 'src' ? 'data:image/svg+xml;base64,' + data.images[value] : value,
      )
    }
    for (const child of children) el.append(restore(child, vector))
    if (shadow) {
      const root = el.attachShadow({ mode: 'open' })
      apply(root, shadow[0])
      for (const child of shadow[1]) root.append(restore(child))
    }
    return el
  }
  let current, previous
  doc.documentElement.lang = 'en'
  doc.documentElement.classList.add('ak-m-overlay-scrollbars')
  return ({ screen, mobile, dark }, css) => {
    const key = ({ flow: 'login', apps: 'library' }[screen] ?? screen) + (mobile ? '-mobile' : '')
    const mode = dark ? 'dark' : 'light'
    doc.documentElement.dataset.theme = mode
    doc.documentElement.classList.toggle('pf-theme-dark', dark)
    if (previous !== css) {
      theme.replaceSync(passive(css))
      previous = css
    }
    if (key !== current) {
      const [ids, structure] = data.scenes[key]
      themed.length = 0
      apply(doc, ids)
      doc.body.replaceChildren(restore(structure))
      current = key
    }
    for (const node of themed) node.setAttribute('theme', mode)
  }
}

export function preview(frame) {
  const bounds = frame.parentElement
  let phone, screen, render, last
  function resize() {
    const { clientWidth: w, clientHeight: h } = bounds
    if (!w || !h) return
    const width = phone
      ? 390
      : screen === 'admin'
        ? 1340
        : screen === 'apps'
          ? 1180
          : screen === 'settings'
            ? 1080
            : 960
    const height = phone
      ? 844
      : screen === 'admin'
        ? 820
        : screen === 'apps'
          ? 760
          : screen === 'mfa'
            ? 740
            : 640
    const scale = Math.min(1, w / width, h / height)
    frame.width = phone ? width : Math.ceil(w / scale)
    frame.height = phone ? height : Math.ceil(h / scale)
    frame.style.transform = 'translate(-50%, -50%) scale(' + scale + ')'
  }
  new ResizeObserver(resize).observe(bounds)
  const ready =
    frame.contentDocument?.URL === 'about:srcdoc' && frame.contentDocument.body
      ? Promise.resolve()
      : new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }))
  Promise.all([unpack(), ready])
    .then(([data]) => {
      render = renderer(frame, data)
      if (last) render(...last)
      frame.setAttribute('aria-busy', 'false')
    })
    .catch((error) => {
      document.getElementById('preview-error').hidden = false
      console.error(error)
    })
  return (state, css) => {
    phone = state.mobile
    screen = state.screen
    frame.classList.toggle('phone', phone)
    resize()
    last = [{ ...state }, css]
    render?.(...last)
  }
}
