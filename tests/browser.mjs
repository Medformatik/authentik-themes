import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium, firefox, webkit } from 'playwright-core'
import { style, screenshot } from './visual.mjs'
import { render, flows } from './frontend.mjs'
import { loadTheme } from '../scripts/load.mjs'

export async function runBrowser(design) {
  const { theme, prefix } = design
  const css = readFileSync('dist/' + theme + '-all.css', 'utf8')
  const {
    generator: { createTheme, scheme },
    assets,
  } = await loadTheme(theme)
  const teal = createTheme({ seed: '#006a60', font: false, backdrop: false }, assets)
  const engine = process.env.ENGINE || 'chromium'
  const browser = await { chromium, firefox, webkit }[engine].launch()
  const stock = process.argv.includes('--stock')
  const update = process.argv.includes('--update')
  const selected = process.argv.slice(2).filter((s) => !s.startsWith('--'))
  const cases = [
    ...(design.extra ?? []),
    ['login', { shot: 'login' }],
    ['password', { dark: true, shot: 'password-dark' }],
    ['combined', { width: 320, height: 580, lang: 'de' }],
    ['error', { width: 390, height: 740, dark: true, shot: 'error-mobile' }],
    ['setup', { width: 320, height: 710, dark: true }],
    ['configure', { width: 320, height: 640 }],
    ['code', { contrast: 'more' }],
    ['mfa', { width: 360, height: 740, shot: 'mfa' }],
    ['enrollment', { width: 360, height: 610 }],
    ['recovery', { width: 740, height: 360 }],
    ['consent', { dark: true }],
    ['deny', {}],
    ['login', { layout: 'sidebar_left', width: 1280 }],
    ['library', { shot: 'library' }],
    ['library', { dark: true, width: 360, height: 740, motion: 'reduce' }],
    ['settings', { dark: true, shot: 'settings-dark' }],
    ['settings', { width: 320, height: 740, dark: true, shot: 'settings-mobile' }],
    ['login', { motion: 'reduce', width: 320, height: 520 }],
    ['login', { custom: true, dark: true }],
    ['login', { forcedColors: 'active', width: 390, height: 720 }],
  ]

  const capture = (page, name) => screenshot(page, name, { theme, engine, stock, update })

  async function verify(page, screen, options) {
    const first = (s) => page.locator(s).first()
    const flow = flows[screen]
    const listMode = page.viewportSize().width <= 768
    const appItem = listMode ? '[part="row"]' : '[part="card"]'
    const target = flow
      ? flow[1].component
      : screen === 'library'
        ? appItem
        : 'ak-user-stage-prompt'
    await first(target).waitFor({ state: 'visible', timeout: 9000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForLoadState('networkidle', { timeout: 6000 })
    if (stock) return capture(page, options.shot)
    await design.inspect?.(page, screen, options, engine)
    const width = page.viewportSize().width
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'document overflow',
    )
    for (const item of await page
      .locator(
        'input.pf-c-form-control:visible, .pf-c-button:visible, .pf-c-login__main, [part="card"]',
      )
      .all()) {
      const rect = await item.boundingBox()
      if (rect && rect.width > 2)
        assert.ok(
          rect.x >= -1 && rect.x + rect.width <= width + 1,
          'out of bounds ' +
            (await item.evaluate((e) => e.outerHTML.slice(0, 100))) +
            ' ' +
            JSON.stringify(rect),
        )
    }
    if (flow) {
      const forced = options.forcedColors === 'active'
      if (!forced) assert.equal(await style(first('body'), 'background-color'), 'rgba(0, 0, 0, 0)')
      const main = first('.pf-c-login__main')
      assert.equal(await style(main, 'border-top-left-radius'), design.sheet)
      if (options.custom) {
        assert.equal(await style(main, prefix + 'primary'), scheme('#006a60', true).primary)
        const font = await style(main, 'font-family')
        assert.match(font, /system-ui/)
        if (design.bundledFont) assert.ok(!font.includes(design.bundledFont))
        assert.match(
          await page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage),
          /flow_background\.jpg/,
        )
      }
      if (forced) {
        assert.ok(await page.evaluate(() => matchMedia('(forced-colors: active)').matches))
        assert.equal(
          await page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage),
          'none',
        )
      }
      const action = first('.pf-c-button.pf-m-primary')
      if (await action.count()) {
        assert.ok(parseFloat(await style(action, 'border-top-left-radius')) >= 24)
        assert.ok((await action.boundingBox()).height >= 48)
        const result = await action.evaluate((el, prefix) => {
          const color = (name) => {
            const value = getComputedStyle(el)
              .getPropertyValue(prefix + name)
              .trim()
            return (
              'rgb(' +
              value
                .slice(1)
                .match(/../g)
                .map((s) => parseInt(s, 16))
                .join(', ') +
              ')'
            )
          }
          const s = getComputedStyle(el)
          const ctx = document.createElement('canvas').getContext('2d')
          const normalized = (value) => {
            ctx.fillStyle = value
            ctx.fillRect(0, 0, 1, 1)
            return 'rgb(' + [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).join(', ') + ')'
          }
          return [
            normalized(s.backgroundColor) === color('primary'),
            s.color === color('on-primary'),
          ]
        }, prefix)
        if (forced) assert.ok(parseFloat(await style(action, 'border-top-width')) >= 1)
        else assert.deepEqual(result, [true, true], 'primary role pair')
      }
      assert.ok(await first('ak-brand-links [data-kind=text]').isVisible())
      if (screen === 'combined') {
        const bottom = first('[part=additional-actions] a')
        await bottom.scrollIntoViewIfNeeded()
        assert.ok((await bottom.boundingBox()).y < page.viewportSize().height)

        assert.ok(await first('.source-button').isVisible())
        assert.ok(await first('a[data-ouia-component-id="passwordless"]').isVisible())
      }
      if (screen === 'mfa') assert.equal(await page.locator('.authenticator-button').count(), 3)
      if (screen === 'configure') {
        const choices = page.locator('fieldset[name="stages"] .authenticator-button .content')
        assert.equal(await choices.count(), 2)
        for (const choice of await choices.all()) {
          assert.ok((await choice.boundingBox()).width > width * 0.55, 'narrow MFA enrollment text')
        }
      }
      if (screen === 'setup') {
        assert.ok(await first('qr-code').isVisible())
        const box = await first('qr-code').boundingBox()
        const svg = await first('qr-code svg').boundingBox()
        assert.ok(svg.width > 140 && Math.abs(svg.width - svg.height) < 1, 'QR must stay square')
        assert.ok(
          svg.x >= box.x && svg.x + svg.width <= box.x + box.width + 1,
          'QR exceeds its container ' + JSON.stringify({ box, svg }),
        )
        assert.equal(await style(first('.qr-buttons .pf-c-button__progress'), 'position'), 'static')
        const confirm = first('.pf-c-button.pf-m-primary')
        await confirm.scrollIntoViewIfNeeded()
        assert.ok(
          (await confirm.boundingBox()).y < page.viewportSize().height,
          'unreachable confirm button',
        )
      }
      if (screen === 'code')
        assert.equal(await first('[name=code]').getAttribute('autocomplete'), 'one-time-code')
      if (screen === 'consent') assert.equal(await page.locator('#permissions li').count(), 2)
      if (screen === 'error')
        assert.ok(await page.getByText('Please check your password', { exact: false }).isVisible())
      if (screen === 'enrollment') assert.equal(await page.locator('input:visible').count(), 3)
      if (options.motion === 'reduce')
        assert.equal(await style(action, 'transition-duration'), '0s')
      await capture(page, options.shot)
      if (screen === 'password') {
        const input = first('input[type=password]')
        assert.ok((await input.boundingBox()).height >= design.password)
        assert.equal(
          await style(first('ak-flow-input-password .pf-c-input-group'), 'border-top-width'),
          '1px',
        )
        const eye = first('ak-flow-input-password button')
        await eye.click()
        assert.equal(await first('ak-flow-input-password input').getAttribute('type'), 'text')
        await eye.click()
        assert.ok(await input.isVisible())
      }
      if (screen === 'login') {
        const input = first('input[name=uidField]')
        await input.focus()
        assert.ok((await input.boundingBox()).height >= design.identifier)
        await page.keyboard.press(
          engine === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab',
        )
        const focus = first(':focus-visible.pf-c-button')
        await focus.waitFor({ timeout: 2000 })
        assert.ok(parseFloat(await style(focus, 'outline-width')) >= 2)
      }
    } else if (screen === 'library') {
      const cards = page.locator(appItem)
      assert.equal(await cards.count(), 6)
      if (options.motion === 'reduce')
        assert.equal(await style(cards.first(), 'transition-duration'), '0s')
      assert.equal(
        await style(cards.first(), 'border-top-left-radius'),
        listMode ? design.row : design.tile,
      )
      const search = first('input[name=application-search]')
      assert.ok((await search.boundingBox()).height >= design.search)
      await capture(page, options.shot)
      if (!listMode) {
        const toggle = first('.library-view-toggle')
        await toggle.focus()
        await page.keyboard.press('Space')
        await first('[part="row"]').waitFor({ timeout: 4000 })
        await toggle.click()
        await cards.first().waitFor({ timeout: 4000 })
      }
      await search.fill('Calendar')
      await cards.nth(1).waitFor({ state: 'detached', timeout: 5000 })
      assert.equal(await cards.count(), 1)
    } else {
      assert.equal(
        await style(first('ak-user-settings-flow-executor .pf-c-card'), 'border-top-left-radius'),
        design.group,
      )
      await capture(page, options.shot)
      if (width <= 768)
        assert.ok(
          (await first('ak-user-settings-flow-executor input.pf-c-form-control').boundingBox())
            .width >
            width * 0.6,
          'profile field too narrow',
        )
      const offsets = await page.locator('.pf-c-tabs__link:visible').evaluateAll((tabs) =>
        tabs.map((tab) => {
          const box = tab.getBoundingClientRect()
          const text = document.createRange()
          text.selectNodeContents(tab.querySelector('.pf-c-tabs__item-text'))
          const ink = text.getBoundingClientRect()
          return (ink.top + ink.bottom - box.top - box.bottom) / 2
        }),
      )
      assert.ok(
        offsets.length >= 2 && offsets.every((d) => Math.abs(d) <= 1.5),
        'off-center tabs ' + offsets,
      )
      const tab = page.getByRole('tab', { name: 'Credentials' })
      await tab.click({ timeout: 3000 })
      await page.getByText('MFA Devices', { exact: true }).first().waitFor({ timeout: 3000 })
      await page.getByRole('tab', { name: 'Consent', exact: true }).click({ timeout: 3000 })
      const list = page.locator('ak-user-consent-list')
      await list.getByText('Calendar', { exact: true }).first().waitFor({ timeout: 4000 })
      await list.locator('tbody input[type=checkbox]').first().check({ timeout: 3000 })
      await list.locator('ak-forms-delete-bulk button.pf-m-danger').first().click({ timeout: 3000 })
      const confirm = first('ak-spinner-button.pf-m-danger button:visible')
      await confirm.waitFor({ timeout: 4000 })
      const cancel = page.getByRole('button', { name: 'Cancel', exact: true }).first()
      assert.ok(await cancel.isVisible())
      assert.equal(await style(confirm, prefix + 'fill'), await style(confirm, prefix + 'error'))
      const headings = page.locator('ak-used-by-table th[scope=col]:visible')
      assert.equal(await headings.count(), 3)
      for (const cell of await headings.all()) {
        assert.ok(
          await cell.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
          'clipped consent heading',
        )
      }
      assert.notEqual(
        await style(confirm, 'background-color'),
        await style(cancel, 'background-color'),
      )
      await cancel.click({ timeout: 3000 })
      await confirm.waitFor({ state: 'hidden', timeout: 3000 })
    }
  }

  async function isolation() {
    const page = await browser.newPage()
    await page.setContent(
      '<ak-interface-admin></ak-interface-admin><ak-flow-executor></ak-flow-executor>',
    )
    const comparison = await page.evaluate(
      ({ text, prefix }) => {
        const host = document.querySelector('ak-interface-admin')
        const root = host.attachShadow({ mode: 'open' })
        root.innerHTML = '<button class="pf-c-button pf-m-primary">Save</button>'
        const button = root.querySelector('button')
        const read = () =>
          [...getComputedStyle(button)].map((key) => getComputedStyle(button).getPropertyValue(key))
        const before = read()
        const sheet = new CSSStyleSheet()
        sheet.replaceSync(text)
        document.adoptedStyleSheets = [sheet]
        root.adoptedStyleSheets = [sheet]
        return [
          JSON.stringify(before) === JSON.stringify(read()),
          getComputedStyle(host).getPropertyValue(prefix + 'primary'),
        ]
      },
      { text: readFileSync('dist/' + theme + '.css', 'utf8'), prefix },
    )
    assert.deepEqual(comparison, [true, ''])
    await page.close()
    console.log('PASS admin isolation fixture')
  }

  try {
    for (const name of selected)
      assert.ok(
        cases.some(([id]) => id === name),
        'Unknown screen ' + name,
      )
    if (!stock) await isolation()
    for (const [screen, options] of cases) {
      if (selected.length && !selected.includes(screen)) continue
      if (stock && !options.shot) continue
      if (options.forcedColors && engine !== 'chromium') continue
      const { page, problems } = await render(browser, screen, {
        css: stock ? '' : options.custom ? teal : css,
        ...options,
      })
      try {
        await verify(page, screen, options)
        assert.deepEqual(problems, [])
        console.log('PASS', screen, options)
      } catch (error) {
        console.error(screen, options, problems.slice(0, 2))
        await page.screenshot({ path: '.cache/failure.png', fullPage: true })
        throw error
      } finally {
        await page.close()
      }
    }
  } finally {
    await browser.close()
  }
}
