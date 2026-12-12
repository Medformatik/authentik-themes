import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { loadTheme } from '../../../scripts/load.mjs'

const file = resolve('dist/theme-builder.html')
const html = readFileSync(file, 'utf8')
assert.ok(
  html.includes('MIT License') &&
    html.includes('Apache License') &&
    html.includes('SIL OPEN FONT LICENSE'),
)
const {
  generator: { createTheme, scheme },
  assets,
} = await loadTheme('material-you')
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1180, height: 820 } })
  const issues = []
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) issues.push(r.url())
  })
  // Simulate denied clipboard permission without touching the host clipboard.
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.goto(pathToFileURL(file).href)
  const field = (id) => page.locator('#' + id)
  const download = async () => {
    const event = page.waitForEvent('download')
    await field('download').click()
    const result = await event
    return readFileSync(await result.path(), 'utf8')
  }
  const checkRole = async (seed, dark) => {
    const primary = await field('preview').evaluate((el) =>
      getComputedStyle(el).getPropertyValue('--m3-primary').trim(),
    )
    assert.equal(primary, scheme(seed, dark).primary)
  }
  assert.deepEqual(issues, [])
  assert.ok((await download()) === readFileSync('dist/material-you.css', 'utf8'))
  mkdirSync('.cache', { recursive: true })
  await page.screenshot({ path: '.cache/builder.png', fullPage: true })
  await page.getByRole('button', { name: 'Teal' }).click()
  assert.equal(await field('seed').inputValue(), '#006a60')
  await checkRole('#006a60', false)
  await field('dark').click()
  await checkRole('#006a60', true)
  await field('seed').fill('#12')
  assert.ok((await field('download').isDisabled()) && (await field('copy').isDisabled()))
  await field('seed').fill('#c96c31')
  await field('font').uncheck()
  assert.ok((await download()) === createTheme({ seed: '#c96c31', font: false }, assets))
  await field('font').check()
  await field('backdrop').uncheck()
  assert.ok((await download()) === createTheme({ seed: '#c96c31', backdrop: false }, assets))
  await field('font').uncheck()
  const expected = createTheme({ seed: '#c96c31', font: false, backdrop: false }, assets)
  assert.ok((await download()) === expected)
  await field('copy').click()
  assert.ok((await field('manual').inputValue()) === expected && (await field('manual').isVisible()))
  await field('picker').fill('#2b7189')
  assert.ok(await field('manual').isHidden())
  await checkRole('#2b7189', true)
  assert.equal(await field('admin').count(), 1)
  for (let mask = 0; mask < 8; mask++) {
    const options = { flow: !!(mask & 1), user: !!(mask & 2), admin: !!(mask & 4) }
    for (const [id, on] of Object.entries(options)) await field(id).setChecked(on)
    if (!mask) {
      assert.ok((await field('download').isDisabled()) && (await field('copy').isDisabled()))
      assert.ok(await field('no-surface').isVisible())
      continue
    }
    assert.ok(
      (await download()) ===
        createTheme({ ...options, seed: '#2b7189', font: false, backdrop: false }, assets),
    )
    for (const [id, on] of Object.entries(options)) {
      if (on) await page.locator('[data-show="' + id + '"]').click()
      assert.equal(await field(id + '-sample').isVisible(), on)
    }
    await page.evaluate(
      ({ css, options }) => {
        const doc = document.createElement('iframe')
        document.body.append(doc)
        const d = doc.contentDocument
        const local = new doc.contentWindow.CSSStyleSheet()
        local.replaceSync(css)
        d.adoptedStyleSheets = [local]
        for (const [name, tag] of Object.entries({
          flow: 'ak-flow-executor',
          user: 'ak-interface-user',
          admin: 'ak-interface-admin',
          other: 'div',
        })) {
          const host = d.createElement(tag)
          if (name === 'user' || name === 'admin') host.append(d.createElement('ak-flow-executor'))
          d.body.replaceChildren(host)
          const root = host.attachShadow({ mode: 'open' })
          const button = root.appendChild(d.createElement('button'))
          root.adoptedStyleSheets = [local]
          for (const safe of [false, true]) {
            d.documentElement.classList.toggle('ak-m-safe-mode', safe)
            const value = doc.contentWindow.getComputedStyle(button).getPropertyValue('--m3-primary')
            if (Boolean(value) !== Boolean(options[name] && !safe))
              throw new Error('scope leak ' + name + ' ' + safe)
          }
        }
        doc.remove()
      },
      { css: createTheme({ ...options, font: false }, assets), options },
    )
  }
  await page.setViewportSize({ width: 320, height: 680 })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(issues, [])
  console.log(
    'PASS offline builder, color roles, validation, copy fallback, responsive layout and all export options',
  )
} finally {
  await browser.close()
}
