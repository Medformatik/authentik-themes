import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname } from 'node:path'
import { PNG } from 'pngjs'
import { contrastRatio } from '../shared/contrast.js'
import { version } from './release.mjs'

export const style = (loc, key) =>
  loc.evaluate((el, k) => getComputedStyle(el).getPropertyValue(k).trim(), key)
// Validate the colors actually paired across nested controls and their enclosing surface.
export async function checkContrast(surface, foreground, prop = 'background-color') {
  await surface.evaluate(async (el) => {
    // Measure the settled state after a palette change, including upstream transitions.
    await Promise.allSettled(
      el
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished),
    )
  })
  const bg = await style(surface, prop)
  const fg = await style(foreground, 'color')
  const ratio = contrastRatio(bg, fg)
  assert.ok(ratio >= 4.5, 'low contrast ' + fg + ' on ' + bg + ' ratio ' + ratio)
}

export async function screenshot(page, name, { theme, engine, stock, update, compare = true }) {
  if (!name || engine !== 'chromium' || (!compare && !update)) return
  const path =
    (stock ? 'docs/stock/' + version : 'themes/' + theme + '/screenshots') + '/' + name + '.png'
  if (update) mkdirSync(dirname(path), { recursive: true })
  const image = await page.screenshot({ animations: 'disabled', caret: 'hide' })
  if (update) return writeFileSync(path, image)
  if (!existsSync(path)) throw new Error('Missing reference ' + path)
  const a = PNG.sync.read(readFileSync(path))
  const b = PNG.sync.read(image)
  assert.deepEqual([a.width, a.height], [b.width, b.height])
  let changed = 0
  for (let i = 0; i < a.data.length; i += 4) {
    if ([0, 1, 2].some((j) => Math.abs(a.data[i + j] - b.data[i + j]) > 22)) changed++
  }
  if (changed / (a.width * a.height) > 0.01) {
    writeFileSync('.cache/' + name + '-actual.png', image)
    assert.fail(name + ' changed in ' + changed + ' pixels. Inspect .cache/' + name + '-actual.png')
  }
}
