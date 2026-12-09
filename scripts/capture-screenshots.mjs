import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const out = 'screenshots'
await mkdir(out, { recursive: true })
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
const page = await context.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e)))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
await page.goto(base)
await page.evaluate(() => localStorage.removeItem('briefready.workspace.v1'))
await page.reload()
const settle = async () => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(350) }
const pages = [
  ['/', 'dashboard'],
  ['/request', 'request'],
  ['/analysis', 'analysis'],
  ['/brief', 'brief'],
  ['/deliverables', 'deliverables'],
  ['/questions', 'questions'],
]
for (const [path, name] of pages) {
  await page.goto(base + path)
  await settle()
  await page.screenshot({ path: `${out}/${name}-desktop.png`, fullPage: true })
}
await page.goto(base)
await settle()
await page.getByRole('button', { name: 'New project brief' }).click()
await page.getByRole('dialog', { name: 'Start a new brief' }).waitFor()
await page.screenshot({ path: `${out}/new-brief-modal.png` })
await page.keyboard.press('Escape')
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(base)
await settle()
await page.screenshot({ path: `${out}/dashboard-mobile.png`, fullPage: true })
await page.getByRole('button', { name: 'Open navigation' }).click()
await page.waitForTimeout(300)
await page.screenshot({ path: `${out}/sidebar-mobile.png` })
await browser.close()
if (errors.length) { console.error(errors); process.exit(1) }
console.log(`Captured ${pages.length + 3} screenshots in ${out}/`)
