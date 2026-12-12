import assert from 'node:assert/strict'
import { style } from '../../../tests/visual.mjs'

export const design = {
  theme: 'liquid-glass',
  prefix: '--lg-',
  sheet: '32px',
  row: '18px',
  tile: '20px',
  group: '18px',
  password: 48,
  identifier: 50,
  search: 44,
  nav: 10,
  action: 20,
  extra: [
    ['login', { width: 640, height: 640, enlarge: true }],
    ['login', { dark: true, contrast: 'more', width: 375 }],
    ['library', { width: 390, height: 844, dark: true, shot: 'library-mobile' }],
    ['login', { width: 1280, height: 720, layout: 'sidebar_right' }],
  ],
  async inspect(page, screen, options) {
    const first = (s) => page.locator(s).first()
    if (options.enlarge) {
      await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
      assert.ok(parseFloat(await style(first('input[name=uidField]'), 'font-size')) >= 32)
      const action = first('.pf-c-button.pf-m-primary')
      await action.scrollIntoViewIfNeeded()
      assert.ok((await action.boundingBox()).y < page.viewportSize().height)
    }
    const main = first('.pf-c-login__main')
    if (await main.count()) {
      if (options.contrast === 'more' || options.forcedColors) {
        assert.equal(await style(main, 'backdrop-filter'), 'none')
      } else {
        assert.notEqual(await style(main, 'box-shadow'), 'none')
        assert.match(await style(main, 'font-family'), /system-ui/)
      }
    }
    if (screen === 'password' || screen === 'error') {
      const input = first('ak-flow-input-password input')
      await input.focus()
      const group = first('ak-flow-input-password .pf-c-input-group')
      assert.equal(await style(input, 'outline-style'), 'none')
      assert.ok(parseFloat(await style(group, 'outline-width')) >= 2)
    }
    if (screen === 'settings' && options.width === 320) {
      const list = await first('.pf-c-tabs__list').boundingBox()
      const frame = await first('.pf-c-tabs.pf-m-vertical').boundingBox()
      assert.ok(Math.abs(frame.width - list.width) <= 2, 'tab group does not fill the control')
      const tabs = await page.locator('.pf-c-tabs__link:visible').all()
      for (const tab of tabs) {
        const rect = await tab.boundingBox()
        assert.ok(rect.height >= 44 && rect.x >= 0 && rect.x + rect.width <= 321)
      }
    }
  },
}
