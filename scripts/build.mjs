import { mkdirSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { getGenerator, readAssets } from './load.mjs'

const {values} = parseArgs({options: {
  seed: {type:'string'}, out: {type:'string'}, 'system-font': {type:'boolean'},
  'keep-background': {type:'boolean'}
}})
const {createTheme} = await getGenerator()
const options = {seed:values.seed, font:!values['system-font'], backdrop:!values['keep-background']}
const assets = readAssets()
const css = createTheme(options, assets)
mkdirSync('dist', {recursive:true})
const custom = Object.keys(values).length > 0
const path = values.out ?? (custom ? 'dist/custom.css' : 'dist/material-you.css')
writeFileSync(path, css)
console.log(path, Buffer.byteLength(css), 'bytes')
