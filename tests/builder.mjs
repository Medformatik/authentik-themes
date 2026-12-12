import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium, firefox, webkit } from 'playwright-core'
import { listThemes, loadTheme } from '../scripts/load.mjs'
import { site, screens } from '../builder/state.js'
import { style } from './visual.mjs'

const read = (file) => readFileSync(file, 'utf8')
const themes = listThemes().filter((theme) => theme.builder)
const root = '.cache/pages/'
const hosted = pathToFileURL(root + 'index.html').href
const packaged = read('dist/theme-builder.html')
for (const notice of ['MIT License', 'Apache License', 'SIL OPEN FONT LICENSE'])
  assert.ok(packaged.includes(notice))
assert.ok(read(root + 'index.html').length < 500000)
assert.deepEqual(
  readdirSync(root).sort(),
  [
    '.nojekyll',
    'index.html',
    'screenshots',
    ...themes.flatMap((t) => [t.builder, ...Object.keys(t.presets)]),
  ].sort(),
)
const engine = process.argv[2] ?? 'chromium'
const browser = await { chromium, webkit, firefox }[engine].launch()
try {
  const size = { width: 1360, height: 850 }
  const page = await browser.newPage({ offline: true, viewport: size })
  page.setDefaultTimeout(6000)
  const issues = []
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) issues.push(r.url())
  })
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  )
  const get = (id) => page.locator('#' + id)
  const preview = page.frameLocator('#preview')
  const sheet = preview.locator('.pf-c-login__main')
  const click = (selector) => page.locator(selector).click()
  const nav = (page) => click('[data-page=' + page + ']')
  const design = (id) => click('[data-design="' + id + '"]')
  const snap = (id) => page.screenshot({ path: '.cache/config-' + id + '.png', fullPage: true })
  const fits = async () =>
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'layout overflow',
    )
  async function download(button = get('download'), name) {
    const event = page.waitForEvent('download')
    await button.click()
    const result = await event
    if (name) assert.equal(result.suggestedFilename(), name)
    return read(await result.path())
  }
  async function gallery() {
    await nav('gallery')
    for (const choice of await get('comparison').locator('button').all()) {
      await choice.click()
      for (const option of await get('capture').locator('option').all()) {
        await get('capture').selectOption(await option.getAttribute('value'))
        assert.ok(
          await get('shot').evaluate(async (img) => {
            await img.decode()
            return img.naturalWidth > 0
          }),
        )
      }
    }
    await get('next').click()
    assert.equal(await get('capture').inputValue(), 'login')
    await get('enlarge').click()
    await get('large').evaluate((img) => img.decode())
    await page.keyboard.press('Escape')
    await fits()
    await nav('configure')
  }
  for (const theme of themes) {
    const glass = theme.id === 'liquid-glass'
    const {
      generator: { scheme, createTheme },
      assets,
    } = await loadTheme(theme.id)
    const file = pathToFileURL('dist/' + theme.builder).href
    const preset = read('dist/' + theme.id + '.css')
    assert.ok(read(root + theme.builder) === packaged)
    await page.goto(file)
    assert.deepEqual(issues, [])
    assert.ok(await get('offline').isHidden())
    assert.ok((await download(get('download'), theme.id + '.css')) === preset)
    assert.equal(await preview.locator('input,form,script').count(), 0)
    if (glass) assert.match(await style(sheet, 'backdrop-filter'), /blur/)
    const teal = glass ? '#008b89' : '#006a60'
    await page.getByRole('button', { name: 'Teal' }).click()
    assert.equal(await get('seed').inputValue(), teal)
    const primary = glass ? '--lg-primary' : '--m3-primary'
    assert.equal(await style(sheet, primary), scheme(teal, false).primary)
    await get('dark').click()
    assert.equal(await style(sheet, primary), scheme(teal, true).primary)
    await get('seed').fill('#ff')
    for (const key of ['download', 'copy', 'share']) assert.ok(await get(key).isDisabled())
    const seed = '#216b93'
    await get('picker').fill(seed)
    if (glass) {
      await get('tint').fill('100')
      assert.equal(await style(sheet, 'backdrop-filter'), 'none')
    } else {
      for (const font of [true, false])
        for (const backdrop of [true, false]) {
          await get('font').setChecked(font)
          await get('backdrop').setChecked(backdrop)
          assert.ok((await download()) === createTheme({ seed, font, backdrop }, assets))
        }
    }
    await get('backdrop').uncheck()
    const custom = { seed, tint: 100, font: false, backdrop: false }
    await get('copy').click()
    assert.ok((await get('manual').inputValue()) === createTheme(custom, assets))
    await get('mobile').click()
    await click('[data-screen=admin]')
    assert.equal(await get('note').textContent(), 'Excluded from export')
    assert.ok((await download()) === createTheme(custom, assets))
    await get('share').click()
    await get('copy-link').click()
    assert.match(await get('link-status').textContent(), /selected/)
    const link = new URL(await get('url').inputValue())
    assert.equal(link.origin + link.pathname, site)
    assert.equal(link.search, '')
    await page.goto(hosted + link.hash)
    assert.ok((await download()) === createTheme(custom, assets))
    assert.equal(await get('dark').getAttribute('aria-pressed'), 'true')
    assert.equal(await get('mobile').getAttribute('aria-pressed'), 'true')
    assert.equal(await get('offline').getAttribute('href'), theme.builder)
    assert.ok(await preview.locator('ak-interface-admin').isVisible())
    await page.goto(file + link.hash)
    for (let mask = 0; mask < 8; mask++) {
      const options = { flow: !!(mask & 1), user: !!(mask & 2), admin: !!(mask & 4) }
      for (const [id, on] of Object.entries(options)) await get(id).setChecked(on)
      if (!mask) {
        for (const key of ['copy', 'download', 'share']) assert.ok(await get(key).isDisabled())
        assert.ok(await get('manual').isHidden())
        assert.ok(await get('problem').isVisible())
        continue
      }
      const css = await download()
      assert.ok(css === createTheme({ ...options, ...custom }, assets))
      for (const [screen, id] of Object.entries(screens)) {
        await click('[data-screen=' + screen + ']')
        assert.equal((await get('note').textContent()) === 'Excluded from export', !options[id])
        assert.ok(
          await preview
            .locator(id === 'flow' ? 'ak-flow-executor' : 'ak-interface-' + id)
            .isVisible(),
        )
      }
      await page.evaluate(
        ({ css, options, glass }) => {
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
                Boolean(actual.getPropertyValue(glass ? '--lg-primary' : '--m3-primary')) !==
                  enabled ||
                (glass && (actual.borderRadius === '999px') !== enabled)
              )
                throw new Error('Scope mismatch on ' + id + ' safe ' + safe)
            }
          }
          test.remove()
        },
        { css, options, glass },
      )
    }
    await get('reset').click()
    assert.ok((await download()) === preset)
    if (glass && engine === 'chromium') {
      const session = await page.context().newCDPSession(page)
      for (const name of ['prefers-reduced-transparency', 'prefers-contrast']) {
        await session.send('Emulation.setEmulatedMedia', {
          features: [{ name, value: name === 'prefers-contrast' ? 'more' : 'reduce' }],
        })
        assert.equal(await style(sheet, 'backdrop-filter'), 'none')
        assert.match(await style(sheet, 'background-color'), /^rgb\(/)
      }
      await session.send('Emulation.setEmulatedMedia', { features: [] })
      await session.detach()
    }
    await nav('install')
    for (const file of Object.keys(theme.presets)) {
      const css = await download(page.locator('[download="' + file + '"]'), file)
      assert.ok(css === read('dist/' + file) && css === read(root + file))
    }
    if (glass) await gallery()
    console.log('PASS ' + theme.name + ' offline exports, isolation, sharing and previews')
  }
  await page.goto(hosted)
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.copied = text
        },
      },
    }),
  )
  await get('copy').click()
  assert.ok((await page.evaluate(() => window.copied)) === read('dist/liquid-glass.css'))
  await get('share').click()
  await get('copy-link').click()
  assert.equal(await page.evaluate(() => window.copied), await get('url').inputValue())
  await page.keyboard.press('Escape')
  await get('expand').click()
  await page.keyboard.press('Escape')
  assert.equal(await get('expand').getAttribute('aria-label'), 'Expand preview')
  for (const theme of themes) {
    await design(theme.id)
    await get('reset').click()
    await sheet.waitFor()
    await sheet.evaluate((el) => el.ownerDocument.fonts.ready.then(() => true))
    await snap(theme.id)
    assert.ok((await download()) === read(root + theme.id + '.css'))
  }
  await get('seed').fill('#ac7413')
  await design('liquid-glass')
  assert.equal(await get('seed').inputValue(), '#ac7413')
  for (const width of [1024, 861, 820, 510, 390, 320]) {
    await page.setViewportSize({ width, height: 750 })
    await fits()
    assert.ok(await preview.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth))
  }
  await page.emulateMedia({ colorScheme: 'dark' })
  await get('dark').click()
  await snap('narrow')
  await gallery()
  await nav('install')
  await fits()
  assert.deepEqual(issues, [])
  console.log('PASS ' + engine + ' hosted package, both galleries, clipboard, keyboard and layout')
} finally {
  await browser.close()
}
