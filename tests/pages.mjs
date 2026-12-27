import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const browser = await chromium.launch({
  channel: process.platform === 'win32' ? 'msedge' : undefined,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const base = 'https://pages.test/robotica/'
  const errors = []
  const types = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.svg':'image/svg+xml'}
  page.on('pageerror', error => errors.push(error.message))
  // Only dist is served, with no fallback at the domain root.
  await page.route('**/*', async route => {
    const url = route.request().url()
    const file = url.slice(base.length) || 'index.html'
    if (url.startsWith(base) && !file.includes('..')) {
      const body = await readFile('dist/' + file).catch(() => null)
      if (body) return route.fulfill({body, contentType:types[extname(file)] || 'application/octet-stream'})
    }
    errors.push(url)
    return route.fulfill({status:404})
  })
  await page.goto(base)
  page.setDefaultTimeout(15000)
  await page.locator('#inicio canvas.ready').waitFor()
  await page.locator('nav a[href="#oficina"]').click()
  await page.locator('#oficina canvas.ready').waitFor()
  await page.locator('.launcher').click()
  await page.getByRole('dialog').waitFor()
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map(img => {
      img.loading = 'eager'
      return img.decode()
    }))
  })
  assert.deepEqual(errors, [])
  console.log('OK /robotica/')
} finally {
  await browser.close()
}
