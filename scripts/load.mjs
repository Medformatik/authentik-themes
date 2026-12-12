import { readdirSync, readFileSync } from 'node:fs'
import { build } from 'esbuild'

const themesDir = new URL('../themes/', import.meta.url)
const interfaces = ['flow', 'user', 'admin']

export function presetOptions(targets) {
  if (
    !Array.isArray(targets) ||
    !targets.length ||
    new Set(targets).size !== targets.length ||
    targets.some((t) => !interfaces.includes(t))
  ) {
    throw new Error('Choose a nonempty subset of interfaces without duplicates: flow,user,admin')
  }
  return Object.fromEntries(interfaces.map((t) => [t, targets.includes(t)]))
}

export function listThemes() {
  const names = readdirSync(themesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()
  if (!names.length) throw new Error('No themes found')
  const outputs = new Set(['custom.css'])
  function reserve(file, extension) {
    if (
      typeof file !== 'string' ||
      !/^[a-z0-9][a-z0-9-]*\.(css|html)$/.test(file) ||
      !file.endsWith(extension) ||
      outputs.has(file)
    )
      throw new Error('Invalid or duplicate output: ' + file)
    outputs.add(file)
  }
  return names.map((id) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Invalid theme folder: ' + id)
    const theme = JSON.parse(readFileSync(new URL(id + '/theme.json', themesDir), 'utf8'))
    if (
      theme.id !== id ||
      typeof theme.name !== 'string' ||
      !theme.name.trim() ||
      !/^\d+\.\d+\.\d+$/.test(theme.version) ||
      !/^\d+\.\d+\.\d+$/.test(theme.authentik) ||
      !theme.presets?.[id + '.css']
    )
      throw new Error('Invalid theme metadata: ' + id)
    for (const [file, targets] of Object.entries(theme.presets)) {
      reserve(file, '.css')
      presetOptions(targets)
    }
    if (theme.builder !== undefined) reserve(theme.builder, '.html')
    return theme
  })
}

export function readTheme(id) {
  const theme = listThemes().find((t) => t.id === id)
  if (!theme) throw new Error('Unknown theme: ' + id)
  return theme
}

// Only import local modules selected from the checked collection.
export async function loadTheme(id) {
  const theme = readTheme(id)
  const { readAssets } = await import(new URL(id + '/assets.mjs', themesDir))
  const { assets, notices = [] } = readAssets()
  const projectLicense = readFileSync(new URL('../LICENSE', import.meta.url), 'utf8').trim()
  const bundle = await build({
    entryPoints: ['themes/' + id + '/theme.js'],
    bundle: true,
    write: false,
    format: 'esm',
  })
  const generator = await import(
    'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
  )
  return {
    generator,
    assets: { ...assets, projectLicense, authentik: theme.authentik },
    notices: [projectLicense, ...notices],
  }
}
