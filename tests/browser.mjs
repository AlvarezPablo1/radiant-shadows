import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { checkAdmin } from './admin.mjs'
import { checkMotion } from './motion.mjs'
import { checkStorage } from './local-storage.mjs'
import { checkProjects } from './projects.mjs'
import { chromium } from 'playwright'

// El navegador sólo recibe el build local y datos simulados, sin conexión con producción.
const root = resolve('dist')
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  const runtime = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.context().route('**/*', async (route) => {
    const { hostname, pathname } = new URL(route.request().url())
    if (hostname !== 'rs.test' || pathname.startsWith('/_vercel/')) return route.abort()
    if (pathname.startsWith('/api/')) {
      const json = pathname === '/api/admin/agenda' ? [] : pathname === '/api/admin/content' ? { content: {}, versions: { news: 'new' } } : {}
      return route.fulfill({ json, headers: { 'X-Content-Version': 'new' } })
    }
    let path = resolve(root, '.' + pathname)
    if (!path.startsWith(root + sep) && path !== root) return route.abort()
    if (existsSync(path) && statSync(path).isDirectory()) path += '/index.html'
    if (pathname === '/noticias/skull-assistant-coach') path = resolve(root, 'article.html')
    if (!existsSync(path)) return route.fulfill({ status: 404, body: '' })
    if (path.includes('/ort.')) runtime.push(path)
    return route.fulfill({ path })
  })

  if (process.argv.includes('--hunt')) {
    const { checkHunt } = await import('./hunt.mjs')
    await checkHunt(context)
  } else if (process.argv.includes('--motion')) {
    await checkMotion(page)
    assert.deepEqual(errors, [])
  } else await checkSite()

  async function checkSite() {
    const routes = ['/', '/noticias', '/noticias/skull-assistant-coach', '/calendario', '/equipo/masculino', '/contacto',
      '/shop', '/quienes-somos', '/logros', '/equipo/staff', '/equipo/creadores', '/equipo/game-changers']
    const overflow = []
    for (const width of [1440, 375, 320]) {
      await page.setViewportSize({ width, height: 820 })
      for (const path of routes) {
        await page.goto('https://rs.test' + path)
        await page.locator('main h1').first().waitFor()
        if (path === '/noticias') {
          const cards = page.locator('main article')
          await cards.first().locator('h2').waitFor()
          assert.equal(await cards.locator('h2 a, h2 button').count(), 0)
          assert.ok(await cards.locator('a[href="/equipo/masculino"]').count() > 0)
          assert.ok(await page.locator('main article:not(:has(a, button))').count() > 0)
        }
        if (path === '/calendario' && width === 1440) {
          const selected = page.locator('button[role=gridcell][aria-selected=true]')
          const date = await selected.getAttribute('data-date')
          await selected.press('ArrowRight')
          await page.waitForFunction(before => document.activeElement.dataset.date && document.activeElement.dataset.date !== before, date)
          await page.keyboard.press('ArrowLeft')
          await page.waitForFunction(before => document.activeElement.dataset.date === before, date)
        }
        if (path === '/contacto') {
          await page.locator('dialog[open]').first().getByText('política de privacidad', { exact: true }).click()
          await page.keyboard.press('Escape')
          assert.equal(await page.locator('input[name=consent]').isChecked(), false)
        }
        const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        if (extra > 0) overflow.push({ width, path, extra })
      }
      console.log(width, 'px ·', routes.length, 'rutas')
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    for (const path of ['/admin', '/agenda']) {
      await page.goto('https://rs.test' + path)
      await page.locator('h1').first().waitFor()
    }
    await checkAdmin(page)
    await page.evaluate(() => localStorage.setItem('rs-doc-v1', JSON.stringify({
      type: 'matchday', roster: 'main', visual: 'players', variant: 0, mascot: 'legacy',
      fields: { rival: 'Borrador anterior' }, people: [], layers: {},
      bg: { preset: 'competitivo', tone: 'deep', seed: 42, smoke: 0, fire: 0, hex: 0, scales: 0, particles: 0,
        shadows: 0, lines: false, silhouette: 'none', silhouetteOpacity: 0, imageDim: 0.4, imageFilter: 'none' },
    })))
    await page.goto('https://rs.test/mediakit')
    await page.locator('canvas').first().waitFor()
    await page.getByRole('button', { name: 'Descargar', exact: true }).click()
    const download = page.waitForEvent('download', { timeout: 25000 })
    await page.getByRole('button', { name: /Descargar sin completar/ }).click()
    const png = readFileSync(await (await download).path())
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1080, 1920])
    console.log('Mediakit · PNG 1080 × 1920')
    await checkProjects(page)
    await checkStorage(page)
    await checkMotion(page)
    assert.deepEqual(errors, [])
    assert.deepEqual(runtime, [])
    assert.deepEqual(overflow, [])
  }
} finally {
  await browser.close()
}
