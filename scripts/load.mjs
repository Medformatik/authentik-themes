import { readFileSync } from 'node:fs'
import { build } from 'esbuild'

export async function getGenerator() {
  const bundle = await build({
    entryPoints: ['src/theme.js'],
    bundle: true,
    write: false,
    format: 'esm',
  })
  return import(
    'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
  )
}

export function readAssets() {
  const read = (path) => readFileSync(path, 'utf8').trim()
  const roboto = 'node_modules/@fontsource-variable/roboto/'
  return {
    font: readFileSync(roboto + 'files/roboto-latin-wght-normal.woff2').toString('base64'),
    license: read(roboto + 'LICENSE'),
    ...Object.fromEntries(
      [
        'base',
        'controls',
        'flow',
        'backdrop',
        'user',
        'admin',
        'admin-controls',
        'admin-data',
        'admin-workflows',
      ].map((name) => [name, read('src/styles/' + name + '.css')]),
    ),
  }
}
