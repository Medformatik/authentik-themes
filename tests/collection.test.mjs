import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  cpSync,
  linkSync,
  existsSync,
  mkdirSync,
  readFileSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { listThemes, loadTheme, readTheme, presetOptions } from '../scripts/load.mjs'
import { interfaceScopes } from '../shared/authentik.js'
import { version } from './release.mjs'

const read = (file) => readFileSync(file, 'utf8')
const license = read('LICENSE').trim()
const cli = (...args) =>
  execFileSync(process.execPath, ['scripts/build.mjs', ...args], { encoding: 'utf8', stdio: 'pipe' })

test('discover themes without importing a design or choosing a path from CLI input', () => {
  const themes = listThemes()
  assert.ok(themes.some((t) => t.id === 'material-you'))
  const listing = cli('--list')
  for (const t of themes)
    assert.ok(listing.includes([t.id, t.name, t.version, 'authentik ' + t.authentik].join(' · ')))
  for (const id of ['../material-you', 'not-a-theme', '']) {
    assert.throws(() => readTheme(id), /Unknown theme/)
    assert.throws(() => cli('--theme', id), /Unknown theme/)
  }
  for (const bad of ['', 'flow,flow', 'user,', 'login', 'admin,unexpected']) {
    assert.throws(() => presetOptions(bad.split(',')), /interface/i)
  }
})

test('scope ownership is independent of the visual design', () => {
  assert.throws(() => interfaceScopes({}), /interface/)
  const single = interfaceScopes({ admin: true })
  assert.equal(single.endUser, '')
  assert.equal(single.scope, single.admin)
  assert.match(single.scope, /ak-m-safe-mode/)
  const flow = interfaceScopes({ flow: true })
  assert.equal(flow.admin, '')
  assert.match(flow.scope, /:not\(:has\(ak-interface-admin, ak-interface-user\)/)
})

test('every advertised preset builds for the verified release with its notices', async () => {
  for (const theme of listThemes()) {
    assert.equal(theme.authentik, version)
    const { generator, assets } = await loadTheme(theme.id)
    for (const [name, targets] of Object.entries(theme.presets)) {
      const css = generator.createTheme(presetOptions(targets), assets)
      assert.ok(css.includes(license), name + ' must carry the project license')
      assert.equal(css.includes('undefined'), false)
      assert.ok(!/@import|url\((?!data:)|[<>&]/i.test(css.replace(/\/\*[^]*?\*\//g, '')))
    }
  }
})

test('explicit theme selection and the original CLI produce identical custom CSS', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'authentik-themes-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const args = ['--seed', '#ac4444', '--interfaces', 'admin,flow', '--system-font', '--keep-background']
  const withId = cli('--theme', 'material-you', ...args, '--out', join(dir, 'selected.css'))
  const legacy = cli(...args, '--out', join(dir, 'legacy.css'))
  assert.ok(withId && legacy)
  const css = read(join(dir, 'selected.css'))
  assert.ok(css === read(join(dir, 'legacy.css')) && css.includes(license))
  assert.ok(!css.includes('woff2;base64') && !css.includes('--m3-sky:'))
})

// Exercise a second design with no builder, font, palette or dependency on Material You.
test('isolated multi-theme build, stale output detection and preset ownership', (t) => {
  const dir = mkdtempSync(join(process.cwd(), '.test-collection-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const path of ['scripts', 'builder', 'shared', 'package.json', 'LICENSE']) {
    cpSync(path, join(dir, path), { recursive: true })
  }
  const run = (...args) =>
    execFileSync(process.execPath, ['scripts/build.mjs', ...args], { cwd: dir, stdio: 'pipe' })
  const readOutput = (name) => read(join(dir, 'dist', name))
  function add(id, extra = {}) {
    const path = join(dir, 'themes', id)
    mkdirSync(path, { recursive: true })
    writeFileSync(
      join(path, 'theme.json'),
      JSON.stringify({
        id,
        name: id,
        version: '0.1.0',
        authentik: version,
        presets: { [id + '.css']: ['admin'], ...extra },
      }),
    )
    writeFileSync(join(path, 'assets.mjs'), "export const readAssets=()=>({assets:{id:'" + id + "'}})")
    writeFileSync(
      join(path, 'theme.js'),
      "export const createTheme=({admin},{id})=>admin ? '/* '+id+' */' : 'off'",
    )
  }
  add('one')
  add('two')
  run('--theme', 'two')
  assert.equal(readOutput('two.css'), '/* two */')
  assert.ok(!existsSync(join(dir, 'dist', 'one.css')))
  run()
  assert.equal(readOutput('one.css'), '/* one */')
  run('--check')
  writeFileSync(join(dir, 'dist', 'one.css'), 'edited')
  assert.throws(() => run('--check'), /Stale/)
  assert.equal(readOutput('one.css'), 'edited')
  assert.throws(() => run('--theme', 'two', '--out', 'dist/one.css'), /reserved/)
  assert.throws(() => run('--theme', 'two', '--out', 'dist/ONE.CSS'), /reserved/)
  assert.equal(readOutput('one.css'), 'edited')
  linkSync(join(dir, 'dist', 'one.css'), join(dir, 'copy.css'))
  assert.throws(() => run('--theme', 'two', '--out', 'copy.css'), /reserved/)
  add('three', { 'two.css': ['flow'] })
  assert.throws(() => run(), /duplicate output/)
  assert.equal(readOutput('one.css'), 'edited')
})
