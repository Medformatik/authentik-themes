// Compare the packaged replay with a fresh render of the pinned application.
// Use the same viewport and presentation data, and bypass scaling in the studio.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { PNG } from 'pngjs'
import { chromium } from 'playwright-core'
import { scene } from '../scripts/scenes.mjs'
import { listThemes } from '../scripts/load.mjs'
import { screens } from '../builder/state.js'

const browser = await chromium.launch()
const choices = process.argv.slice(2)
try {
  const app = await browser.newPage({ offline: true })
  app.setDefaultTimeout(5000)
  await app.goto(pathToFileURL('.cache/pages/index.html').href)
  await app.addStyleTag({
    content: `
  #workshop{z-index:10}
  #canvas{position:fixed;inset:0;z-index:5;border-radius:0}
  #preview{border-radius:0!important;box-shadow:none!important}
`,
  })
  const frame = app.frameLocator('#preview')
  for (const { id } of listThemes().filter((theme) => theme.builder)) {
    if (process.env.DESIGN && process.env.DESIGN !== id) continue
    const css = readFileSync('dist/' + id + '-all.css', 'utf8')
    for (const mobile of [false, true])
      for (const screen of Object.keys(screens)) {
        if (choices.length && !choices.includes(screen)) continue
        const width = mobile ? 390 : screen === 'admin' ? 1340 : 1180
        const height = mobile ? 844 : 820
        const name = { flow: 'login', apps: 'library' }[screen] ?? screen
        const label = id + '-' + name + (mobile ? '-mobile' : '')
        const dark = mobile
        const fresh = await scene(browser, name, { width, height, dark, css })
        const target = PNG.sync.read(
          await fresh.screenshot({ animations: 'disabled', caret: 'hide' }),
        )
        await fresh.close()
        await app.setViewportSize({ width, height })
        await app.evaluate(
          (hash) => {
            location.hash = hash
          },
          'theme=' +
            id +
            '&apply=flow,user,admin&screen=' +
            screen +
            (mobile ? '&device=mobile&mode=dark' : ''),
        )
        await app.waitForFunction(
          ({ screen, mobile, id }) => {
            const doc = document.getElementById('preview').contentDocument
            return (
              document.querySelector('[data-design="' + id + '"][aria-pressed=true]') &&
              document.querySelector(
                '[data-' +
                  (['password', 'mfa'].includes(screen) ? 'stage' : 'screen') +
                  '="' +
                  screen +
                  '"][aria-pressed=true]',
              ) &&
              doc.documentElement.dataset.theme === (mobile ? 'dark' : 'light')
            )
          },
          { screen, mobile, id },
        )
        await app.evaluate(async () => {
          await new Promise((resolve) => requestAnimationFrame(resolve))
          await document.getElementById('preview').contentDocument.fonts.ready
          await new Promise((resolve) => requestAnimationFrame(resolve))
        })
        const bytes = await app.screenshot()
        const { data } = PNG.sync.read(bytes)
        let diff = 0
        for (let i = 0; i < data.length; i += 4)
          if (
            Math.abs(data[i] - target.data[i]) > 22 ||
            Math.abs(data[i + 1] - target.data[i + 1]) > 22 ||
            Math.abs(data[i + 2] - target.data[i + 2]) > 22
          )
            diff++
        const change = (100 * diff) / (width * height)
        console.log(label, change.toFixed(3) + '%')
        if (change > 1) {
          writeFileSync('.cache/' + label + '-preview.png', bytes)
          writeFileSync('.cache/' + label + '-release.png', PNG.sync.write(target))
          process.exitCode = 1
        }
        assert.equal(
          await frame.locator('input,textarea,form,script,iframe,[contenteditable]').count(),
          0,
        )
      }
  }
} finally {
  await browser.close()
}
