import { readFileSync } from 'node:fs'

export function readAssets() {
  const read = (path) => readFileSync(path, 'utf8').trim()
  const roboto = 'node_modules/@fontsource-variable/roboto/'
  const styles = [
    'base',
    'controls',
    'flow',
    'backdrop',
    'user',
    'admin',
    'admin-controls',
    'admin-data',
    'admin-workflows',
  ]
  const license = read(roboto + 'LICENSE')
  const assets = {
    font: readFileSync(roboto + 'files/roboto-latin-wght-normal.woff2').toString('base64'),
    license,
    ...Object.fromEntries(
      styles.map((name) => [name, read(new URL('./styles/' + name + '.css', import.meta.url))]),
    ),
  }
  const notices = [
    'Material Color Utilities · Google LLC · bundled and minified',
    read('node_modules/@material/material-color-utilities/LICENSE'),
    'Roboto · Latin variable font via Fontsource',
    license,
  ]
  return { assets, notices }
}
