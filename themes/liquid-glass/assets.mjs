import { readFileSync } from 'node:fs'

export function readAssets() {
  const read = (name) => readFileSync(new URL('./styles/' + name, import.meta.url), 'utf8').trim()
  const styles = ['base', 'controls', 'flow', 'user', 'admin', 'tables', 'workflows']
  const assets = Object.fromEntries(styles.map((name) => [name, read(name + '.css')]))
  const art = read('tide.svg.in')
  for (const mode of ['light', 'dark']) {
    const svg = art.replace(/#([\da-f]{6})\|([\da-f]{6})/gi, mode === 'dark' ? '#$2' : '#$1')
    assets[mode] = 'url(data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64') + ')'
  }
  return { assets }
}
