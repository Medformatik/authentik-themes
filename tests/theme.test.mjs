import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getGenerator, readAssets } from '../scripts/load.mjs'

const { scheme, createTheme } = await getGenerator()
const assets = readAssets()

function luminance(hex) {
  const values = hex
    .slice(1)
    .match(/../g)
    .map((pair) => parseInt(pair, 16) / 255)
  const [r, g, b] = values.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

for (const seed of [
  '#6750a4',
  '#006a60',
  '#ffffff',
  '#000000',
  '#888888',
  '#ffff00',
  '#0000ff',
  '#ff0055',
]) {
  test('paired colors and boundaries for ' + seed, () => {
    for (const dark of [false, true])
      for (const high of [false, true]) {
        const colors = scheme(seed, dark, high)
        const check = (a, b, min = 4.5) => {
          const x = luminance(colors[a])
          const y = luminance(colors[b])
          const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
          assert.ok(ratio >= min, [seed, dark, high, a, b, ratio].join(' '))
        }
        for (const name of ['primary', 'secondary', 'tertiary', 'error']) {
          check(name, 'on-' + name)
          check(name + '-container', 'on-' + name + '-container')
        }
        for (const surface of [
          'surface',
          'surface-container-low',
          'surface-container',
          'surface-container-high',
        ]) {
          check('on-surface', surface)
          check('on-surface-variant', surface)
          check('link', surface)
          check('edge', surface, 3)
        }
      }
  })
}
test('rejects invalid colors and CSS injection', () => {
  for (const seed of ['', 'red', '#123', '#12345z', '#123456;}', '#00000000']) {
    assert.throws(() => createTheme({ seed }, assets), /six/)
  }
})
test('repeatable single file with no remote assets or unsafe document selectors', () => {
  const css = createTheme({}, assets)
  assert.ok(css === createTheme({ seed: '#6750A4' }, assets))
  assert.ok(css.includes('data:font/woff2;base64,') && css.includes('SIL OPEN FONT LICENSE'))
  const rules = css.replace(/\/\*[^]*?\*\//g, '')
  assert.ok(!/@import|url\((?!data:font)|[<>&]/i.test(rules))
  assert.ok(rules.includes('ak-interface-admin') && rules.includes('@container ak-material'))
  assert.ok(rules.includes('prefers-contrast: more') && rules.includes('[data-theme="dark"]'))
  assert.ok(!createTheme({ font: false }, assets).includes('@font-face'))
})

test('assemble standalone and combined surfaces without stale or unsafe rules', () => {
  const options = { flow: false, user: false, admin: false }
  assert.throws(() => createTheme(options, assets), /interface/)
  for (let mask = 1; mask < 8; mask++) {
    const flow = Boolean(mask & 1),
      user = Boolean(mask & 2),
      admin = Boolean(mask & 4)
    const css = createTheme({ flow, user, admin }, assets)
    assert.equal(css.includes('@container ak-admin'), admin)
    assert.equal(css.includes('.pf-c-login__main-header'), flow)
    assert.equal(css.includes('ak-library::part(card)'), user)
    assert.equal(css.includes('--m3-sky:'), flow)
    assert.equal(css.match(/@font-face/g).length, 1)
    assert.ok(!/@import|url\((?!data:font)|[<>&]/i.test(css.replace(/\/\*[^]*?\*\//g, '')))
  }
})
