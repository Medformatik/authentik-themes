import { readFileSync } from 'node:fs'
import { build } from 'esbuild'

// Only the selected design and its assets are bundled into an offline builder.
export async function bundleBuilder(theme, { assets, notices }) {
  const path = 'themes/' + theme.id + '/builder/builder'
  const bundle = await build({
    entryPoints: [path + '.js'],
    bundle: true,
    minify: true,
    write: false,
    legalComments: 'inline',
    define: { __ASSETS__: JSON.stringify(assets) },
  })
  const licenses = notices.join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  const html = readFileSync(path + '.html', 'utf8')
  return html
    .replaceAll('{{authentik}}', theme.authentik)
    .replace('/* styles */', () => readFileSync(path + '.css', 'utf8'))
    .replace('<!-- licenses -->', () => licenses)
    .replace('<!-- script -->', () => '<script>' + script + '</script>')
}
