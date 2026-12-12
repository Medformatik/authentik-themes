import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { loadTheme } from '../../../scripts/load.mjs'
import { style } from '../../../tests/visual.mjs'

const {
  generator: { createTheme, scheme },
  assets,
} = await loadTheme('liquid-glass')
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1180, height: 800 } })
  page.setDefaultTimeout(4500)
  const issues = []
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) issues.push(req.url())
  })
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  )
  await page.goto(pathToFileURL('dist/liquid-glass-builder.html').href)
  const get = (id) => page.locator('#' + id)
  const preview = page.frameLocator('#preview')
  const sheet = preview.locator('.pf-c-login__main')
  const download = async () => {
    const event = page.waitForEvent('download')
    await get('download').click()
    const result = await event
    return readFileSync(await result.path(), 'utf8')
  }
  mkdirSync('.cache', { recursive: true })
  const snap = async (name) =>
    page.screenshot({ path: '.cache/glass-' + name + '.png', fullPage: true })
  await snap('builder')
  assert.deepEqual(issues, [])
  const preset = readFileSync('dist/liquid-glass.css', 'utf8')
  assert.ok((await download()) === preset)
  assert.match(await style(sheet, 'backdrop-filter'), /blur/)
  await page.getByRole('button', { name: 'Teal' }).click()
  await get('dark').click()
  assert.equal(await style(sheet, '--lg-primary'), scheme('#008b89', true).primary)
  await get('seed').fill('#ff')
  assert.ok((await get('download').isDisabled()) && (await get('copy').isDisabled()))
  await get('picker').fill('#216b93')
  await get('tint').fill('100')
  assert.equal(await style(sheet, 'backdrop-filter'), 'none')
  await get('backdrop').uncheck()
  const custom = { tint: 100, seed: '#216b93', backdrop: false }
  await get('copy').click()
  assert.ok((await get('manual').inputValue()) === createTheme(custom, assets))
  for (let mask = 0; mask < 8; mask++) {
    const options = { flow: !!(mask & 1), user: !!(mask & 2), admin: !!(mask & 4) }
    for (const [id, on] of Object.entries(options)) await get(id).setChecked(on)
    if (!mask) {
      assert.ok((await get('download').isDisabled()) && (await get('copy').isDisabled()))
      assert.ok(await get('manual').isHidden())
      continue
    }
    const css = await download()
    assert.ok(css === createTheme({ ...options, ...custom }, assets))
    for (const [id, on] of Object.entries(options)) {
      const button = page.locator('[data-screen=' + id + ']')
      assert.equal(await button.isEnabled(), on)
      if (!on) continue
      await button.click()
      assert.ok(
        await preview
          .locator(id === 'flow' ? 'ak-flow-executor' : 'ak-interface-' + id)
          .isVisible(),
      )
    }
    await page.evaluate(
      ({ css, options }) => {
        const test = document.body.appendChild(document.createElement('iframe'))
        const d = test.contentDocument
        const sheet = new test.contentWindow.CSSStyleSheet()
        sheet.replaceSync(css)
        d.adoptedStyleSheets = [sheet]
        for (const [id, tag] of Object.entries({
          flow: 'ak-flow-executor',
          user: 'ak-interface-user',
          admin: 'ak-interface-admin',
          other: 'div',
        })) {
          const host = d.createElement(tag)
          if (id === 'admin' || id === 'user') host.append(d.createElement('ak-flow-executor'))
          d.body.replaceChildren(host)
          const root = host.attachShadow({ mode: 'open' })
          root.adoptedStyleSheets = [sheet]
          const button = root.appendChild(d.createElement('button'))
          button.className = 'pf-c-button pf-m-primary'
          for (const safe of [false, true]) {
            d.documentElement.classList.toggle('ak-m-safe-mode', safe)
            const actual = test.contentWindow.getComputedStyle(button)
            const enabled = Boolean(options[id] && !safe)
            if (
              Boolean(actual.getPropertyValue('--lg-primary')) !== enabled ||
              (actual.borderRadius === '999px') !== enabled
            )
              throw new Error('Scope mismatch on ' + id + ' safe ' + safe)
          }
        }
        test.remove()
      },
      { css, options },
    )
  }
  await get('reset').click()
  assert.ok((await download()) === preset)
  const session = await page.context().newCDPSession(page)
  for (const name of ['prefers-reduced-transparency', 'prefers-contrast']) {
    await session.send('Emulation.setEmulatedMedia', {
      features: [{ name, value: name === 'prefers-contrast' ? 'more' : 'reduce' }],
    })
    assert.equal(await style(sheet, 'backdrop-filter'), 'none')
    assert.match(await style(sheet, 'background-color'), /^rgb\(/)
  }
  await session.send('Emulation.setEmulatedMedia', { features: [] })
  await get('dark').click()
  await page.setViewportSize({ width: 320, height: 680 })
  await get('preview').scrollIntoViewIfNeeded()
  await sheet.waitFor()
  await snap('narrow')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.ok(await preview.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth))
  assert.deepEqual(issues, [])
  console.log(
    'PASS Liquid Glass offline preview, tint, exports, isolation, safe mode and accessibility settings',
  )
} finally {
  await browser.close()
}
