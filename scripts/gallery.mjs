import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { listThemes } from './load.mjs'
import { version } from '../tests/release.mjs'
import { scene } from './scenes.mjs'
import { gallery } from '../builder/screens.mjs'

const selected = process.argv.slice(2)
const browser = await chromium.launch()
try {
  for (const id of [
    'stock',
    ...listThemes()
      .filter((t) => t.builder)
      .map((t) => t.id),
  ]) {
    if (process.env.DESIGN && id !== process.env.DESIGN) continue
    const base = id === 'stock' ? 'docs/stock/' + version : 'themes/' + id + '/screenshots'
    const css = id === 'stock' ? '' : readFileSync('dist/' + id + '-all.css', 'utf8')
    mkdirSync(base, { recursive: true })
    for (const [key, [, screen, width, height, dark]] of Object.entries(gallery)) {
      if (selected.length && !selected.includes(key)) continue
      const page = await scene(browser, screen, { width, height, dark, css, scale: 2 })
      try {
        const session = await page.context().newCDPSession(page)
        const { data } = await session.send('Page.captureScreenshot', {
          format: 'webp',
          quality: 96,
          clip: { x: 0, y: 0, width, height, scale: 2 },
        })
        const image = Buffer.from(data, 'base64')
        writeFileSync(base + '/' + key + '.webp', image)
        console.log(id, key, image.length)
      } finally {
        await page.close()
      }
    }
  }
} finally {
  await browser.close()
}
