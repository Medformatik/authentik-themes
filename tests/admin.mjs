import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium, firefox, webkit } from 'playwright-core'
import { admin } from './admin-data.mjs'
import { render } from './frontend.mjs'

const engine = process.env.ENGINE || 'chromium'
const stock = process.argv.includes('--stock')
const capture = process.argv.includes('--update')
const selected = process.argv.slice(2).filter((s) => !s.startsWith('--'))
const css = (preset) => readFileSync('dist/material-you' + preset + '.css', 'utf8')
const all = css('-all'),
  only = css('-admin')
const cases = [
  ['users', 'identity/users', 'ak-user-list tbody tr', { shot: true }],
  [
    'mobile',
    'identity/users',
    'ak-user-list tbody tr',
    { width: 390, height: 844, dark: true, shot: true },
  ],
  [
    'dashboard',
    'administration/overview',
    'ak-admin-overview canvas',
    { dark: true, shot: true, width: 1420, height: 940 },
  ],
  ['wizard', 'identity/users', 'ak-user-list tbody tr', { dark: true, shot: true }],
  ['roles', 'identity/roles', 'ak-role-list tbody tr', { contrast: 'more', width: 390, height: 844 }],
  ['permissions', 'identity/users/1', 'ak-tabs [role=tab]', { dark: true }],
  ['events', 'events/log', 'ak-event-list tbody tr', { motion: 'reduce' }],
  ['brand', 'core/brands', 'ak-brand-list tbody tr', {}],
  ['provider', 'core/providers', 'ak-provider-list tbody tr', {}],
  ['narrow', 'core/providers', 'ak-provider-list tbody tr', { width: 360, height: 740, dark: true }],
  ['diagram', 'flow/flows/example', 'ak-flow-diagram g.node', { shot: true }],
]
const style = (loc, key) =>
  loc.evaluate((el, k) => getComputedStyle(el).getPropertyValue(k).trim(), key)
// Validate the colors actually paired across nested controls and their enclosing surface.
async function checkContrast(surface, foreground, prop = 'background-color') {
  await surface.evaluate(async (el) => {
    // Measure the settled state after a palette change, including upstream transitions.
    await Promise.allSettled(
      el
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished),
    )
  })
  const luminance = (rgb) => {
    assert.match(rgb, /^rgb\(/, 'expected opaque computed color')
    const [r, g, b] = rgb
      .match(/\d+/g)
      .map((s) => Number(s) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const bg = await style(surface, prop)
  const fg = await style(foreground, 'color')
  const [a, b] = [bg, fg].map(luminance)
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  assert.ok(ratio >= 4.5, 'low contrast ' + fg + ' on ' + bg + ' ratio ' + ratio)
}
for (const name of selected)
  assert.ok(
    cases.some(([id]) => id === name),
    'Unknown admin case ' + name,
  )
const browser = await { chromium, firefox, webkit }[engine].launch()
try {
  for (const [name, path, target, options] of cases) {
    if (selected.length && !selected.includes(name)) continue
    if (stock && !options.shot) continue
    const { page, problems } = await render(browser, path, {
      ...options,
      admin,
      css: stock ? '' : options.dark ? only : all,
      width: options.width || 1280,
      height: options.height || 820,
    })
    const first = (s) => page.locator(s).first()
    const by = (role, label) => page.getByRole(role, { name: label, exact: true }).first()
    const click = (label) => by('button', label).click()
    page.setDefaultTimeout(5200)
    async function snapshot() {
      if (!options.shot || engine !== 'chromium') return
      const path = 'docs/screens/' + (stock ? 'stock-' : '') + 'admin-' + name + '.png'
      if (capture) await page.screenshot({ path, animations: 'disabled', caret: 'hide' })
    }
    try {
      await first(target).waitFor({ state: 'visible', timeout: 11500 })
      await page.waitForLoadState('networkidle', { timeout: 8500 })
      await page.evaluate(() => document.fonts.ready)
      if (['wizard', 'provider', 'narrow'].includes(name)) {
        await click(name === 'wizard' ? 'New User' : 'New Provider')
        await first(
          name === 'wizard' ? 'ak-wizard input[type=radio]' : 'ak-wizard [role=option]',
        ).waitFor()
      }
      await snapshot()
      assert.deepEqual(problems, [])
      if (stock) {
        console.log('PASS stock', name)
        continue
      }
      const width = page.viewportSize().width
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'page overflow',
      )
      const sidebar = first('ak-sidebar')
      const current = first('ak-sidebar [part~=current]')
      if (name === 'mobile') await click('Expand navigation')
      if (name === 'users' || name === 'mobile') {
        await current.waitFor()
        assert.ok(parseFloat(await style(current, 'border-radius')) >= 20, 'active navigation pill')
        const row = await current.boundingBox()
        const label = await current.locator('[part=label-text]').first().boundingBox()
        assert.ok(
          Math.abs(label.y + label.height / 2 - row.y - row.height / 2) <= 1.5,
          'off-center current item',
        )
        await click('Directory')
        await current.waitFor({ state: 'hidden' })
        await click('Directory')
        await current.waitFor()
        if (name === 'mobile') {
          await click('Collapse navigation')
          await sidebar.waitFor({ state: 'hidden' })
          const search = first('ak-user-list textarea.ql')
          assert.ok(
            await search.evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
            'clipped query hint',
          )
          const headers = page.locator('ak-user-list .pf-c-table__text')
          assert.ok(
            await headers.evaluateAll(
              (items) => items.length && items.every((el) => el.scrollWidth <= el.clientWidth + 1),
            ),
            'clipped sort label',
          )
          const edit = first('ak-user-list tbody .ak-c-table__actions button')
          await edit.scrollIntoViewIfNeeded()
          const bounds = await edit.boundingBox()
          assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width, 'unreachable row action')
          await first('ak-user-list tbody input[type=checkbox]').scrollIntoViewIfNeeded()
        }
        const newUser = by('button', 'New User')
        assert.ok(parseFloat(await style(newUser, 'border-radius')) >= 20)
        assert.ok(await by('button', 'Delete').isDisabled())
        const box = first('ak-user-list tbody input[type=checkbox]')
        const topBox = first('ak-user-list thead input[type=checkbox]')
        assert.ok(
          Math.abs((await topBox.boundingBox()).x - (await box.boundingBox()).x) < 2,
          'checkbox column alignment',
        )
        if (name === 'users') {
          const title = await first('ak-page-navbar .page-title').boundingBox()
          const bar = await first('ak-page-navbar .main-content').boundingBox()
          assert.ok(
            Math.abs(title.y + title.height / 2 - bar.y - bar.height / 2) < 2,
            'toolbar heading alignment',
          )
        }
        await box.check()
        assert.ok(await by('button', 'Delete').isEnabled())
        await page.mouse.move(0, 0)
        const selectedRow = first('ak-user-list tbody tr:has(.pf-c-table__check input:checked)')
        await page.emulateMedia({ contrast: 'more' })
        await checkContrast(selectedRow, selectedRow.locator('a').first())
        await checkContrast(selectedRow, selectedRow.locator('td').first())
        await checkContrast(selectedRow, selectedRow.locator('.ak-c-table__actions button').first())
        await page.emulateMedia({ contrast: 'no-preference' })
        await click('Delete')
        const cancel = by('button', 'Cancel')
        await cancel.waitFor()
        await cancel.click()
        await cancel.waitFor({ state: 'hidden' })
        if (name === 'users') {
          await click('Toggle notifications drawer')
          await first('.pf-c-drawer__panel:visible').waitFor()
          await click('Toggle notifications drawer')
          await by('button', 'New User').focus()
          await page.keyboard.press(
            engine === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab',
          )
          await first('button:focus-visible').waitFor()
          assert.ok(parseFloat(await style(first('button:focus-visible'), 'outline-width')) >= 2)
          await click('Open Command Palette')
          const command = first('ak-command-palette-modal .command-input')
          await command.fill('Users')
          await first('ak-command-palette-modal .command-item.selected').waitFor()
          assert.ok(parseFloat(await style(first('dialog[open]'), 'border-radius')) >= 24)
          await command.fill('')
          await page.keyboard.press('Escape')
          await command.waitFor({ state: 'hidden' })
        }
      }
      if (['wizard', 'provider', 'narrow'].includes(name)) {
        assert.ok(parseFloat(await style(first('dialog.ak-c-dialog[open]'), 'border-radius')) >= 24)
        if (name === 'wizard') {
          await by('radio', 'Internal User').check()
          await by('textbox', 'Username').fill('example')
          await by('button', 'Create').waitFor()
          await click('Back')
          const chosen = first('ak-wizard .pf-c-radio:has(:checked)')
          await chosen.waitFor()
          await page.emulateMedia({ contrast: 'more' })
          await checkContrast(chosen, chosen.locator('.pf-c-radio__label'))
          await checkContrast(chosen, chosen.locator('.pf-c-radio__description'))
        } else {
          assert.ok((await page.locator('ak-wizard [role=option]').count()) >= 2)
          const option = by('option', 'OAuth2/OpenID Provider')
          await option.click()
          const field = first('ak-provider-oauth2-form input.pf-c-form-control')
          await field.waitFor()
          const rect = await field.boundingBox()
          assert.ok(
            rect.width >= 180 && rect.x + rect.width <= width,
            'provider input clipped ' + JSON.stringify(rect),
          )
          await click('Back')
        }
        await click('Cancel')
      }
      if (name === 'dashboard') {
        assert.ok(
          parseFloat(await style(first('ak-admin-status-system .pf-c-card'), 'border-radius')) >= 12,
        )
        assert.equal(await page.getByText('OK', { exact: true }).count(), 1)
        assert.ok((await first(target).boundingBox()).height > 40)
      }
      if (name === 'roles') {
        const auditors = page.getByText('Auditors', { exact: true }).first()
        await auditors.waitFor()
        for (const button of await page.getByRole('button', { name: 'Go to next page' }).all()) {
          const b = await button.boundingBox()
          assert.ok(b.width >= 32 && b.height >= 32 && b.x + b.width <= width, 'pagination hit area')
        }
        await click('Go to next page')
        await page.getByText('Maintainers', { exact: true }).first().waitFor()
        await click('Go to previous page')
        await auditors.waitFor()
        const search = by('searchbox', 'Table Search')
        assert.notEqual(
          await style(search, 'background-color'),
          'rgba(0, 0, 0, 0)',
          'invisible search field',
        )
        await search.fill('Support')
        await search.press('Enter')
        await auditors.waitFor({ state: 'hidden' })
        await page.getByText('Support', { exact: true }).first().waitFor()
      }
      if (name === 'events') assert.ok(await first('ak-event-list canvas').isVisible())
      if (name === 'permissions') {
        await by('tab', 'Permissions').click()
        await by('button', 'Assign Role Object Permission').waitFor()
        assert.equal(await by('tab', 'Permissions').getAttribute('aria-selected'), 'true')
      }
      if (name === 'brand') {
        await click('Edit "authentik" Brand')
        const editor = first('ak-code-editor .cm-content')
        await editor.scrollIntoViewIfNeeded()
        assert.ok(await editor.isVisible())
        const frame = first('ak-code-editor .cm-editor')
        assert.ok(
          (await frame.boundingBox()).height <= page.viewportSize().height / 2,
          'oversize Brand CSS field',
        )
        await editor.focus()
        assert.ok(parseFloat(await style(frame, 'outline-width')) >= 2, 'editor focus')
        await click('Cancel')
      }
      if (name === 'diagram') {
        assert.equal(await page.locator('ak-flow-diagram g.node').count(), 4)
        const tools = page.locator('ak-flow-diagram .ak-diagram-toolbar button')
        assert.equal(await tools.count(), 4)
        for (const button of await tools.all()) {
          const b = await button.boundingBox()
          const box = await button.evaluate(
            (el) => el.closest('foreignObject').getBoundingClientRect().bottom,
          )
          assert.ok(b.height >= 24 && b.y + b.height <= box + 1, 'clipped diagram toolbar')
        }
        const fill = await style(first('ak-flow-diagram g.node polygon'), 'fill')
        const expected = await first('ak-flow-diagram').evaluate((el) => {
          const hex = getComputedStyle(el).getPropertyValue('--m3-primary-container').trim()
          return (
            'rgb(' +
            hex
              .slice(1)
              .match(/../g)
              .map((s) => parseInt(s, 16))
              .join(', ') +
            ')'
          )
        })
        assert.equal(fill, expected)
        await page.emulateMedia({ contrast: 'more' })
        await checkContrast(
          first('ak-flow-diagram g.node[data-ak-node] .label-container path'),
          tools.first(),
          'fill',
        )
      }
      assert.deepEqual(problems, [])
      console.log('PASS admin', name)
    } catch (e) {
      console.error(name, problems.slice(0, 2))
      await page.screenshot({ path: '.cache/admin-failure.png' })
      writeFileSync('.cache/admin-failure.txt', await page.locator('body').ariaSnapshot())
      throw e
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
