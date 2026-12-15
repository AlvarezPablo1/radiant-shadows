import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import axe from 'axe-core'

// El build y las funciones se ejecutan en local. --public sólo permite lecturas de contenido público.
const live = process.argv.includes('--public')
const vite = await createServer({
  configFile: false, envDir: false, server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const browser = await chromium.launch()
const root = resolve('dist')
const failures = []
try {
  const { DEFAULT_CONTENT } = await vite.ssrLoadModule('/src/shared/content/content.ts')
  const { ORIGIN, pages } = await vite.ssrLoadModule('/server/seo.ts')
  const { GET } = await vite.ssrLoadModule('/api/publicaciones.ts')
  const read = globalThis.fetch
  let content = DEFAULT_CONTENT
  if (live) {
    const response = await read(ORIGIN + '/api/content?fresh=1')
    assert(response.ok && !response.headers.get('x-missing-collections'))
    content = { ...DEFAULT_CONTENT, ...await response.json() }
  }
  process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_example_test'
  globalThis.fetch = async url => {
    assert.equal(new URL(url).pathname, '/content/news.json')
    return Response.json(content.news)
  }
  const run = query => GET(new Request('https://rs.test/api/publicaciones?' + query))
  const sitemap = await (await run('format=sitemap')).text()
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  assert(paths.length >= pages.length && new Set(paths).size === paths.length)
  assert.equal((await run('id=does-not-exist')).status, 404)
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(10000)
  page.on('pageerror', e => failures.push(e.message))
  const images = new Map()
  const uploads = new Set(JSON.stringify(content).match(/https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/uploads\/[\w.-]+/g) ?? [])
  if (live) for (const url of uploads) {
    const r = await read(url)
    assert(r.ok && r.headers.get('content-type').startsWith('image/'))
    images.set(url, { body: Buffer.from(await r.arrayBuffer()), contentType: r.headers.get('content-type'), headers: { 'Access-Control-Allow-Origin': '*' } })
  }
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    const path = url.pathname
    if (images.has(url.href)) return route.fulfill(images.get(url.href))
    if (url.hostname !== 'rs.test' || path.startsWith('/_vercel/')) return route.abort()
    if (path.startsWith('/api/')) {
      const json = path === '/api/content' ? content : path === '/api/admin/content' ? { content, versions: {} } : path === '/api/admin/agenda' ? [] : {}
      return route.fulfill({ json })
    }
    if (path.startsWith('/noticias/')) {
      const response = await run('id=' + path.split('/')[2])
      return route.fulfill({ status: response.status, contentType: 'text/html', body: await response.text() })
    }
    let file = resolve(root, '.' + path)
    assert(file.startsWith(root + sep) || file === root)
    if (existsSync(file) && statSync(file).isDirectory()) file += '/index.html'
    if (!existsSync(file)) {
      failures.push(path)
      return route.fulfill({ status: 404 })
    }
    return route.fulfill({ path: file })
  })
  const titles = new Set()
  const issues = new Map()
  async function scan(path) {
    await page.evaluate(axe.source)
    const results = await page.evaluate(async () => (await window.axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
    })).violations.map(v => [v.id, v.nodes.map(n => [n.html.slice(0, 125), n.failureSummary.slice(0, 160)])]))
    for (const [rule, nodes] of results) {
      for (const [html, why] of nodes) issues.set(rule + ' ' + html, [path, why])
    }
  }
  for (const path of [...paths, '/admin', '/agenda', '/mediakit']) {
    const staff = !paths.includes(path)
    const article = path.startsWith('/noticias/')
    await page.goto('https://rs.test' + path)
    await page.locator(path === '/mediakit' ? 'canvas' : 'h1').first().waitFor({ state: 'attached' })
    if (staff) assert.match(await page.getAttribute('meta[name=robots]', 'content'), /noindex/)
    else {
      const meta = await page.evaluate(() => ({
        title: document.title, canonical: document.querySelector('link[rel=canonical]').href,
        og: document.querySelector('meta[property="og:url"]').content,
        description: document.querySelector('meta[name=description]').content,
        type: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@type'],
      }))
      assert.equal(meta.canonical, ORIGIN + path)
      assert.equal(meta.og, meta.canonical)
      assert(meta.description.trim())
      if (article) assert.equal(meta.type, 'NewsArticle')
      else if (path === '/') assert.equal(meta.type, 'SportsOrganization')
      else assert.match(meta.type, /Page$/)
      if (titles.has(meta.title)) failures.push('Título repetido ' + path)
      titles.add(meta.title)
    }
    if (path === '/noticias') {
      assert.equal(await page.locator('main article h2 a, main article h2 button').count(), 0)
      const cards = page.locator('main article')
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded()
        const picture = card.locator('img:visible').first()
        await picture.waitFor()
        assert(await picture.evaluate(img => img.decode().then(() => true, () => false)))
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    }
    await scan(path)
    if (path === '/mediakit') {
      for (const label of ['Fondo', 'Roster', 'Marca', 'Copy', 'Edición', 'Descargar']) {
        await page.getByRole('button', { name: label, exact: true }).first().click()
        if (label === 'Copy') await page.locator('.right .panel-scroll').waitFor()
        await scan(label)
        if (label === 'Marca') {
          const add = page.getByRole('button', { name: 'Agregar fuente', exact: true })
          await add.click()
          await scan('Agregar fuente')
          await page.keyboard.press('Escape')
          assert(await add.evaluate(el => el === document.activeElement))
        }
      }
      await page.keyboard.press('Escape')
      await page.locator('.project-link').click()
      await page.locator('.project-grid').waitFor()
      await scan('Mis proyectos')
    }
  }
  console.log(paths.length, 'páginas indexables,', images.size, 'imágenes de Vercel,', issues.size, 'hallazgos')
  for (const [key, [path, why]] of issues) console.log(path, key, why)
  console.log(failures)
  assert.deepEqual(failures, [])
  assert.equal(issues.size, 0)
} finally {
  await browser.close()
  await vite.close()
}
