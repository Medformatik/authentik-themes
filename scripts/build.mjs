import { statSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { bundleBuilder } from '../builder/bundle.mjs'
import { listThemes, loadTheme, readTheme, presetOptions } from './load.mjs'

const { values } = parseArgs({
  options: {
    theme: { type: 'string' },
    list: { type: 'boolean' },
    check: { type: 'boolean' },
    seed: { type: 'string' },
    tint: { type: 'string' },
    out: { type: 'string' },
    'system-font': { type: 'boolean' },
    'keep-background': { type: 'boolean' },
    interfaces: { type: 'string' },
  },
})
const { theme: id, list, check, ...custom } = values
const themes = listThemes()
const selected = id === undefined ? themes : [readTheme(id)]
const customizing = Object.keys(custom).length > 0
if ((list && (check || customizing)) || (check && customizing))
  throw new Error('Use --list, --check and custom exports separately')

function output(path, content) {
  if (check) {
    if (readFileSync(path, 'utf8') !== content)
      throw new Error('Stale ' + path + '. Run npm run build.')
    console.log('Verified', path)
    return
  }
  mkdirSync('dist', { recursive: true })
  writeFileSync(path, content)
  console.log(path, Buffer.byteLength(content), 'bytes')
}

if (list) {
  for (const t of selected)
    console.log([t.id, t.name, t.version, 'authentik ' + t.authentik].join(' · '))
} else if (customizing) {
  // Keep the original Material You CLI usable without specifying a theme.
  const theme = readTheme(id ?? 'material-you')
  const path = custom.out ?? 'dist/custom.css'
  const reserved = themes.flatMap((t) => Object.keys(t.presets).concat(t.builder ?? []))
  // A preset can also be reached via another spelling or link on the local filesystem.
  const destination = statSync(path, { throwIfNoEntry: false })
  if (
    reserved.some((file) => {
      const target = resolve('dist', file)
      if (resolve(path).toLowerCase() === target.toLowerCase()) return true
      if (!destination) return false
      const preset = statSync(target, { throwIfNoEntry: false })
      return preset && preset.dev === destination.dev && preset.ino === destination.ino
    })
  )
    throw new Error('That path is reserved for a preset or builder. Choose another --out file.')
  const targets = custom.interfaces?.split(',') ?? theme.presets[theme.id + '.css']
  const options = {
    ...presetOptions(targets),
    seed: custom.seed,
    font: !custom['system-font'],
    backdrop: !custom['keep-background'],
  }
  const { generator, assets } = await loadTheme(theme.id)
  if (custom.tint !== undefined) {
    if (generator.defaultTint === undefined)
      throw new Error(theme.name + ' does not support --tint')
    if (!/^\d+$/.test(custom.tint)) throw new Error('Use an integer percentage for --tint')
    options.tint = Number(custom.tint)
  }
  output(path, generator.createTheme(options, assets))
} else {
  for (const theme of selected) {
    const loaded = await loadTheme(theme.id)
    for (const [file, targets] of Object.entries(theme.presets)) {
      output('dist/' + file, loaded.generator.createTheme(presetOptions(targets), loaded.assets))
    }
  }
  if (selected.some((theme) => theme.builder)) {
    const builders = themes.filter((theme) => theme.builder)
    const html = await bundleBuilder(builders)
    for (const theme of builders) output('dist/' + theme.builder, html)
  }
}
