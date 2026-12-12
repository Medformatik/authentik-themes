import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { gunzipSync } from 'node:zlib'
import { version } from './release.mjs'
import { screens } from '../builder/state.js'

const data = JSON.parse(gunzipSync(readFileSync('builder/captures/' + version + '.json.gz')))

test('each preview has desktop and mobile layouts from the tested release', () => {
  assert.equal(data.version, version)
  const expected = Object.keys(screens).flatMap((key) => {
    const name = { flow: 'login', apps: 'library' }[key] ?? key
    return [name, name + '-mobile']
  })
  assert.deepEqual(Object.keys(data.scenes).sort(), expected.sort())
})

test('the preview archive contains passive components and self-contained styles', () => {
  function check(node) {
    if (typeof node === 'string') return
    const [tag, attrs, children, shadow] = node
    assert.doesNotMatch(
      tag,
      /^(script|style|link|iframe|form|input|textarea|object|embed|base|meta)$/i,
    )
    for (const [key, value] of Object.entries(attrs)) {
      assert.doesNotMatch(key, /^(on|srcdoc|contenteditable|srcset|action|formaction)/i)
      if (key === 'src') {
        assert.equal(tag, 'img')
        assert.ok(Object.hasOwn(data.images, value))
      }
      if (key === 'href') assert.equal(value, '#')
      if (key === 'style') assert.equal(value, 'display:contents')
    }
    children.forEach(check)
    if (shadow) shadow[1].forEach(check)
  }
  for (const [, tree] of Object.values(data.scenes)) check(tree)
  for (const sheet of data.sheets)
    assert.ok(!/@import|url\((?!["']?(?:data:|#))/i.test(sheet), 'unexpected CSS dependency')
  for (const bytes of Object.values(data.images)) {
    const svg = Buffer.from(bytes, 'base64').toString('utf8')
    assert.ok(
      !/<script|<foreignObject|\son\w+=|(?:href|src)=["'](?!#)/i.test(svg),
      'unexpected SVG content',
    )
  }
})
