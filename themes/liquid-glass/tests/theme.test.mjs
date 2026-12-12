import assert from 'node:assert/strict'
import { test } from 'node:test'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { contrastRatio } from '../../../shared/contrast.js'
import { loadTheme } from '../../../scripts/load.mjs'

const {
  assets,
  generator: { scheme, createTheme },
} = await loadTheme('liquid-glass')

test('foregrounds survive both extremes behind the thinnest allowed glass', () => {
  for (const seed of [
    '#0088ff',
    '#ffffff',
    '#ff0000',
    '#00ff00',
    '#0000ff',
    '#ffff00',
    '#000000',
    '#777777',
    '#ffaabb',
  ]) {
    for (const dark of [false, true])
      for (const high of [false, true]) {
        const c = scheme(seed, dark, high)
        const pair = (a, b, min = high ? 7 : 4.5) => {
          const ratio = contrastRatio(c[a], c[b])
          assert.ok(ratio >= min, [seed, dark, high, a, c[a], b, c[b], ratio].join(' '))
        }
        pair('primary', 'on-primary')
        pair('error', 'on-error')
        for (const bg of ['canvas', 'panel', 'field', 'selection', 'worst']) {
          for (const role of ['ink', 'muted', 'link']) pair(role, bg)
          pair('edge', bg, 3)
        }
        for (const role of ['success', 'danger', 'info', 'warning']) pair(role, role + '-panel')
      }
  }
})

test('custom export rejects malformed colors and invalid material density', () => {
  for (const seed of ['red', '#fff', '#abcdef;}', null, 8])
    assert.throws(() => createTheme({ seed }, assets), /six/)
  for (const tint of [-1, 101, NaN, 10.1, null, '10'])
    assert.throws(() => createTheme({ tint }, assets), /tint/i)
})

test('each combination owns only its selected surfaces and wallpaper', () => {
  for (let mask = 0; mask < 8; mask++) {
    const options = { flow: !!(mask & 1), user: !!(mask & 2), admin: !!(mask & 4) }
    const build = () => createTheme(options, assets)
    if (!mask) {
      assert.throws(build, /interface/)
      continue
    }
    const css = build()
    assert.equal(css.includes('data:image/svg+xml'), options.flow)
    assert.equal(css.includes(':host(ak-library-impl)'), options.user)
    assert.equal(css.includes(':host(ak-sidebar)'), options.admin)
    assert.equal(css.includes('@container ak-glass-admin'), options.admin)
    assert.ok(!css.includes('--m3-') && !css.includes('@font-face'))
    assert.match(css, /prefers-reduced-motion/)
    assert.match(css, /forced-colors/)
    assert.match(css, /prefers-reduced-transparency/)
    assert.match(css, /prefers-contrast: more/)
    assert.match(css, /ak-m-safe-mode/)
    assert.equal(css, build())
  }
  assert.ok(!createTheme({ backdrop: false }, assets).includes('data:image'))
  assert.ok(!createTheme({ tint: 100 }, assets).includes('blur('))
})

test('custom CLI tint matches the builder generator and fails closed on invalid input', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'authentik-liquid-glass-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const out = join(dir, 'test.css')
  const run = (tint, id = 'liquid-glass') =>
    execFileSync(
      process.execPath,
      ['scripts/build.mjs', '--theme', id, '--tint', tint, '--out', out],
      { stdio: 'pipe' },
    )
  run('0')
  for (const bad of ['101', '1.2', '', 'true']) assert.throws(() => run(bad), /tint/i)
  assert.throws(() => run('40', 'material-you'), /does not support --tint/)
  assert.ok(readFileSync(out, 'utf8') === createTheme({ tint: 0 }, assets))
})
