import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initialState, fragment } from '../builder/state.js'
import { listThemes, loadTheme } from '../scripts/load.mjs'

const themes = []
for (const theme of listThemes().filter((t) => t.builder))
  themes.push({ ...theme, ...(await loadTheme(theme.id)) })
test('shared URLs preserve export and preview settings independently of the entry point', () => {
  for (const theme of themes) {
    const start = initialState(themes, theme.builder)
    assert.equal(start.theme.id, theme.id)
    const options = {
      ...start,
      seed: '#1284ac',
      admin: true,
      user: false,
      screen: 'apps',
      page: 'install',
      dark: true,
      mobile: true,
      backdrop: false,
    }
    if (theme.assets.font) options.font = false
    if (theme.generator.defaultTint !== undefined) options.tint = 0
    assert.deepEqual(initialState(themes, 'index.html', fragment(options)), options)
  }
})
test('unrecognized URL options cannot select arbitrary files, HTML, or empty exports', () => {
  const file = 'liquid-glass-builder.html'
  const invalid =
    '#theme=../../private&color=xx&tint=111&apply=bad&screen=__proto__&device=data:&page=toString&token=secret'
  const state = initialState(themes, file, invalid)
  assert.deepEqual(state, initialState(themes, file))
  assert.ok(!fragment(state).includes('secret'))
})
