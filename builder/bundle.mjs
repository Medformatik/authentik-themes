import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { loadTheme } from '../scripts/load.mjs'

import { gallery as captures } from './screens.mjs'

// Only the hosted gallery needs separate image files. Use the same allowlist in both builds.
export function gallery(themes, writeImage) {
  function images(from, to) {
    return Object.fromEntries(
      Object.keys(captures).map((screen) => {
        const file = screen + '.webp'
        const bytes = readFileSync(from + '/' + file)
        const path = 'screenshots/' + to + '/' + file
        if (writeImage) writeImage(path, bytes)
        return [screen, writeImage ? path : 'data:image/webp;base64,' + bytes.toString('base64')]
      }),
    )
  }
  const sources = {}
  for (const { id, authentik } of themes) {
    sources[id] = images('themes/' + id + '/screenshots', id)
    sources[authentik] ??= images('docs/stock/' + authentik, authentik)
  }
  return sources
}

// A single, deterministic document serves every offline filename. The filename selects the design.
export async function bundleBuilder(themes, writeImage) {
  if (new Set(themes.map((theme) => theme.authentik)).size !== 1)
    throw new Error('All configurator designs must target the same preview release')
  const notices = new Set()
  for (const [name, credit] of Object.entries({
    authentik: 'authentik · captured interface, CSS and logo',
    patternfly: 'PatternFly 4 · styles and pficon',
    elements: 'PatternFly Elements',
    fontawesome:
      'Font Awesome Free 5 · Copyright Fonticons, Inc. · font under the SIL Open Font License 1.1',
  }))
    notices.add(credit + '\n' + readFileSync('builder/captures/' + name + '.LICENSE', 'utf8'))
  const imports = ["import { mount } from './builder/app.js'"]
  const entries = []
  for (const [i, theme] of themes.entries()) {
    const { assets, notices: licenses } = await loadTheme(theme.id)
    for (const text of licenses) notices.add(text)
    imports.push('import * as design' + i + " from './themes/" + theme.id + "/theme.js'")
    entries.push('{ ...' + JSON.stringify({ ...theme, assets }) + ', generator:design' + i + ' }')
  }
  const bundle = await build({
    stdin: {
      contents: imports.join('\n') + '\nmount([' + entries.join(',') + '], ' + !writeImage + ')',
      resolveDir: process.cwd(),
    },
    bundle: true,
    minify: true,
    write: false,
    legalComments: 'inline',
  })
  const archive = readFileSync('builder/captures/' + themes[0].authentik + '.json.gz', 'base64')
  const licenses = [...notices].join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  const images = JSON.stringify(gallery(themes, writeImage)).replaceAll('<', '\\u003c')
  return readFileSync('builder/index.html', 'utf8')
    .replace('/* styles */', () => readFileSync('builder/style.css', 'utf8'))
    .replace('<!-- licenses -->', () => licenses)
    .replace('<!-- layouts -->', () => archive)
    .replace('<!-- images -->', () => images)
    .replace('<!-- script -->', () => '<script>' + script + '</script>')
}
