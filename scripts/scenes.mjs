import assert from 'node:assert/strict'
import { render, flows } from '../tests/frontend.mjs'
import { admin } from '../tests/admin-data.mjs'
import { profile } from '../tests/showcase.mjs'

const adminRoutes = {
  admin: ['identity/users', 'ak-user-list tbody tr'],
  wizard: ['identity/users', 'ak-user-list tbody tr'],
  diagram: ['flow/flows/example', 'ak-flow-diagram g.node'],
  dashboard: ['administration/overview', 'ak-admin-overview canvas'],
}
export async function scene(browser, screen, { css = '', width, height, dark = false, scale = 1 }) {
  const route = adminRoutes[screen]
  const target =
    route?.[1] ??
    flows[screen]?.[1].component ??
    (screen === 'settings'
      ? 'ak-user-stage-prompt'
      : width <= 768
        ? '[part="row"]'
        : '[part="card"]')
  const { page, problems } = await render(browser, route?.[0] ?? screen, {
    showcase: true,
    width,
    height,
    dark,
    css,
    scale,
    admin: route ? admin : undefined,
  })
  page.setDefaultTimeout(9000)
  await page.locator(target).first().waitFor()
  await page.waitForLoadState('networkidle')
  if (screen === 'settings') {
    for (const [key, , value] of profile)
      await page.locator('ak-user-stage-prompt input[name="' + key + '"]').fill(value)
  }
  if (screen === 'wizard') {
    await page.getByRole('button', { name: 'New User', exact: true }).click()
    await page.locator('ak-wizard input[type=radio]').first().waitFor()
    await page.locator('ak-wizard input[type=radio]').first().check()
    await page.mouse.move(0, 0)
  }
  await page.evaluate(async () => {
    let el = document.activeElement
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement
    if (el?.blur) el.blur()
    await document.fonts.ready
    await Promise.allSettled(
      document
        .getAnimations({ subtree: true })
        .filter((a) => a.effect.getTiming().iterations !== Infinity)
        .map((a) => a.finished),
    )
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  // The dashboard draws chart bars on a canvas after the surrounding cards settle.
  if (screen === 'dashboard') {
    await page
      .locator('ak-admin-overview canvas')
      .first()
      .evaluate(async (canvas) => {
        const context = canvas.getContext('2d')
        // Chart.js animations use requestAnimationFrame, outside the CSS animation list.
        let last = '',
          stable = 0
        for (let attempts = 0; attempts < 40; attempts++) {
          const frame = canvas.toDataURL()
          stable = last === frame ? stable + 1 : 0
          if (stable >= 2) {
            const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
            let blue = 0
            for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 2] > pixels[i] + 90) blue++
            if (blue > canvas.width * 3) return
          }
          last = frame
          await new Promise((resolve) => setTimeout(resolve, 100))
        }
        throw new Error('Dashboard chart did not finish drawing')
      })
  }
  assert.deepEqual(problems, [])
  return page
}
