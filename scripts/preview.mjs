// Capture the public release against local, synthetic responses. The configurator only
// replays element data and styles, never the authentik runtime, forms or API requests.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright-core'
import { dir } from '../tests/assets.mjs'
import { version } from '../tests/release.mjs'
import { avatar, icon } from '../tests/showcase.mjs'
import { scene } from './scenes.mjs'

const assets = join(dir, 'web/dist/assets')
const bundle = { version, sheets: [], images: {}, fonts: {}, scenes: {} }
for (const [name, file] of [
  ['pficon', 'pficon-G5MXBGE4'],
  ['Font Awesome 5 Free', 'fa-solid-900-VBWCXSSH'],
]) {
  bundle.fonts[name] = readFileSync(join(assets, 'packages/fonts/' + file + '.woff2'), 'base64')
}

function image(path) {
  if (path === '/static/dist/assets/icons/icon_left_brand.svg')
    return readFileSync(join(assets, 'icons/icon_left_brand.svg'), 'utf8')
  const person = /^\/avatar(\d*)\.svg$/.exec(path)
  if (person) return avatar(Number(person[1]))
  const tile = /^\/icons\/(\d+)\.svg$/.exec(path)
  if (tile) return icon(Number(tile[1]))
  throw new Error('Unrecognized preview asset ' + path)
}

// These are CSSOM rules from the release. Replace all font and image references
// with our local allowlist, and share identical sheets across components.
function sheet(source) {
  const css = source
    // Do not show the release's pre-upgrade placeholder in a scriptless frame.
    .replace(/ak-flow-executor:not\(:defined\)[^{]*\{[^}]*\}/g, '')
    .replace(/@font-face\s*{[^}]*}/gi, '')
    .replace(/url\((?!["']?(?:data:|#))[^)]*\)/gi, 'none')
    .replace(/\n+/g, '\n')
    .trim()
  if (/@import/i.test(css)) throw new Error('Unexpected import')
  let id = bundle.sheets.indexOf(css)
  if (id === -1) id = bundle.sheets.push(css) - 1
  return id
}

async function capture(page) {
  // Serialise only the live interface subtree. Exclude inactive panels, telemetry,
  // links and executable content. Preserve slots, parts and component boundaries.
  const snapshot = await page.evaluate(() => {
    const sheets = []
    const styles = (root) =>
      [...root.styleSheets, ...root.adoptedStyleSheets]
        .filter((s) => !s.ownerNode?.matches('[data-id="brand-css"]'))
        .map((s) => {
          const css = [...s.cssRules].map((rule) => rule.cssText).join('\n')
          const index = sheets.indexOf(css)
          return index < 0 ? sheets.push(css) - 1 : index
        })
    const tags = new Set(
      'a article aside b button caption code dd details div dl dt em fieldset footer h1 h2 h3 h4 h5 h6 header hr i img label legend li main kbd search nav ol option output p progress section select slot small span strong summary table tbody td th thead time tr ul br svg path circle g rect polygon line polyline title'.split(
        ' ',
      ),
    )
    const attrs = new Set(
      'id name username headers part exportparts class role type vertical sidebar size ql aria-orientation scope colspan aria-selected aria-expanded aria-current aria-hidden aria-required aria-invalid aria-checked aria-sort slot disabled hidden checked selected tabindex title alt viewBox d fill stroke width height rx ry x y cx cy r points stroke-linecap stroke-linejoin stroke-width fill-rule clip-rule transform'.split(
        ' ',
      ),
    )
    function children(root) {
      return Array.from(root.childNodes, visit).filter((n) => n !== null)
    }
    function visit(node) {
      if (node.nodeType === 3) return node.data.replace(/\s+/g, ' ')
      if (node.nodeType !== 1 || node.style?.display === 'none') return null
      const tag = node.localName
      if (
        node.matches(
          'script,style,link,dialog,datalist,menu,[popover],button[type=reset],ak-notification-drawer,ak-message-container,ak-command-palette,ak-enterprise-status,ak-skip-to-content,ak-debug,template,[hidden]',
        )
      )
        return null
      if (tag === 'input' && node.type === 'hidden') return null
      if (node.matches('[role=tabpanel]') && !node.getClientRects().length) return null
      const field = tag === 'input' || tag === 'textarea'
      const name = field || tag === 'form' ? 'ak-preview-' + tag : tag
      if (!tags.has(name) && !name.startsWith('ak-') && !name.startsWith('pf-'))
        throw new Error('Unexpected element ' + name)
      const props = {}
      for (const attr of node.attributes) {
        if (attrs.has(attr.name) || (attr.name.startsWith('data-') && !attr.name.includes('url'))) {
          if (!attr.value.includes('://')) props[attr.name] = attr.value
        }
      }
      if (tag === 'a') props.href = '#'
      if (tag === 'img') props.src = node.getAttribute('src')
      if (tag === 'button') props.type = 'button'
      if (node.hasAttribute('theme')) props.theme = 'light'
      if (node.style?.display === 'contents') props.style = 'display:contents'
      if (field) {
        const value = node.type === 'checkbox' ? '' : node.value
        const hint =
          node.type === 'search' || node.type === 'password' || tag === 'textarea'
            ? node.placeholder
            : ''
        if (!value && hint) props['data-hint'] = ''
        return [name, props, [value || hint || '']]
      }
      const result = [name, props, children(node)]
      if (node.shadowRoot) result.push([styles(node.shadowRoot), children(node.shadowRoot)])
      return result
    }
    const root = document.querySelector('ak-drawer,ak-interface-user,ak-interface-admin')
    return { root: visit(root), document: styles(document), sheets }
  })
  const refs = snapshot.sheets.map(sheet)
  function reindex(node) {
    if (typeof node === 'string') return
    const [tag, attrs, children, shadow] = node
    if (tag === 'img') {
      const path = attrs.src
      bundle.images[path] ??= Buffer.from(image(path)).toString('base64')
    }
    children.forEach(reindex)
    if (shadow) {
      shadow[0] = shadow[0].map((i) => refs[i])
      shadow[1].forEach(reindex)
    }
  }
  reindex(snapshot.root)
  return [snapshot.document.map((i) => refs[i]), snapshot.root]
}

const browser = await chromium.launch()
try {
  for (const name of ['login', 'password', 'mfa', 'library', 'settings', 'admin']) {
    for (const mobile of [false, true]) {
      const screen = await scene(browser, name, {
        width: mobile ? 390 : 1340,
        height: mobile ? 844 : 820,
      })
      const key = name + (mobile ? '-mobile' : '')
      bundle.scenes[key] = await capture(screen)
      console.log(key, bundle.sheets.length)
      await screen.close()
    }
  }
} finally {
  await browser.close()
}
const file = 'builder/captures/' + version + '.json.gz'
const archive = gzipSync(JSON.stringify(bundle), { level: 9 })
writeFileSync(file, archive)
console.log(file, archive.length, 'bytes')
