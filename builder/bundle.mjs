import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { loadTheme } from '../scripts/load.mjs'

const screens = {
  login: 'Sign in',
  'password-dark': 'Password · dark',
  mfa: 'Multi-factor authentication',
  'error-mobile': 'Sign-in error · mobile',
  library: 'Applications',
  'settings-dark': 'Settings · dark',
  'settings-mobile': 'Settings · mobile',
  'admin-dashboard': 'Dashboard',
  'admin-users': 'Users',
  'admin-mobile': 'Users · mobile',
  'admin-wizard': 'Setup wizard',
  'admin-diagram': 'Flow diagram',
}

// Only the hosted gallery needs separate image files. Use the same allowlist in both builds.
export function gallery(themes, writeImage) {
  function images(from, to) {
    return Object.fromEntries(
      Object.keys(screens).map((screen) => {
        const file = screen + '.png'
        const bytes = readFileSync(from + '/' + file)
        const path = 'screenshots/' + to + '/' + file
        if (writeImage) writeImage(path, bytes)
        return [screen, writeImage ? path : 'data:image/png;base64,' + bytes.toString('base64')]
      }),
    )
  }
  const sources = {}
  for (const { id, authentik } of themes) {
    sources[id] = images('themes/' + id + '/screenshots', id)
    sources[authentik] ??= images('docs/stock/' + authentik, authentik)
  }
  return { screens, sources }
}

// A single, deterministic document serves every offline filename. The filename selects the design.
export async function bundleBuilder(themes, writeImage) {
  const notices = new Set()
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
  const licenses = [...notices].join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  const images = JSON.stringify(gallery(themes, writeImage)).replaceAll('<', '\\u003c')
  return readFileSync('builder/index.html', 'utf8')
    .replace('/* styles */', () => readFileSync('builder/style.css', 'utf8'))
    .replace('<!-- licenses -->', () => licenses)
    .replace('<!-- images -->', () => images)
    .replace('<!-- script -->', () => '<script>' + script + '</script>')
}
