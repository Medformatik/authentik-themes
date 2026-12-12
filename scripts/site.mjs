import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { bundleBuilder } from '../builder/bundle.mjs'
import { listThemes } from './load.mjs'

const site = '.cache/pages/'
const themes = listThemes().filter((theme) => theme.builder)
rmSync(site, { recursive: true, force: true })
function publish(path, bytes) {
  mkdirSync(dirname(site + path), { recursive: true })
  writeFileSync(site + path, bytes)
}
for (const theme of themes) {
  for (const file of [theme.builder, ...Object.keys(theme.presets)]) {
    publish(file, readFileSync('dist/' + file))
  }
}
publish('index.html', await bundleBuilder(themes, publish))
publish('.nojekyll', '')
console.log('Built ' + site + 'index.html')
