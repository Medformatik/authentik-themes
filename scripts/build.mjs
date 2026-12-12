import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { build } from 'esbuild'
import { getGenerator, readAssets } from './load.mjs'

const { values } = parseArgs({
  options: {
    seed: { type: 'string' },
    out: { type: 'string' },
    'system-font': { type: 'boolean' },
    'keep-background': { type: 'boolean' },
    interfaces: { type: 'string' },
  },
})
const { createTheme } = await getGenerator()
const targets = (values.interfaces ?? 'flow,user').split(',')
if (targets.some((t) => !['flow', 'user', 'admin'].includes(t))) {
  throw new Error('Use --interfaces with a comma-separated subset of flow,user,admin')
}
const options = {
  flow: targets.includes('flow'),
  user: targets.includes('user'),
  admin: targets.includes('admin'),
  seed: values.seed,
  font: !values['system-font'],
  backdrop: !values['keep-background'],
}
const assets = readAssets()
const css = createTheme(options, assets)
mkdirSync('dist', { recursive: true })
const custom = Object.keys(values).length > 0
const path = values.out ?? (custom ? 'dist/custom.css' : 'dist/material-you.css')
writeFileSync(path, css)
console.log(path, Buffer.byteLength(css), 'bytes')

if (!custom) {
  writeFileSync('dist/material-you-all.css', createTheme({ admin: true }, assets))
  writeFileSync(
    'dist/material-you-admin.css',
    createTheme({ flow: false, user: false, admin: true }, assets),
  )
  const bundle = await build({
    entryPoints: ['src/builder.js'],
    bundle: true,
    minify: true,
    write: false,
    legalComments: 'inline',
    define: { __ASSETS__: JSON.stringify(assets) },
  })
  const read = (path) => readFileSync(path, 'utf8')
  const notices = [
    'Material Color Utilities · Google LLC · bundled and minified',
    read('node_modules/@material/material-color-utilities/LICENSE'),
    'Roboto · Latin variable font via Fontsource',
    assets.license,
  ]
    .join('\n')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
  const builder = read('src/builder.html')
    .replace('/* styles */', () => read('src/builder.css'))
    .replace('<!-- licenses -->', () => notices)
    .replace(
      '<!-- script -->',
      () => '<script>' + bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script') + '</script>',
    )
  writeFileSync('dist/theme-builder.html', builder)
  console.log('dist/theme-builder.html', Buffer.byteLength(builder), 'bytes')
}
