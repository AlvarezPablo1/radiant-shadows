import assert from 'node:assert/strict'

// Ejecutar con npm run build && node tests/browser.mjs --hunt
const url = 'https://rs.test/'
const key = 'rs-juego-navidad-2026'
const treats = p => p.getByRole('button', { name: /escondid[oa]|^Hidden /i })
const prize = p => p.locator('[role=status] code')
const reopen = p => p.getByRole('button', { name: /ExitLag/ })
const ready = p => p.locator('main h1').first().waitFor()
async function visit(p, date = '2026-12-24', path = '') {
  await p.clock.setFixedTime(new Date(date + 'T12:00:00Z'))
  await p.goto(url + path)
  await ready(p)
}
async function pick(p, index = 0) {
  const before = await treats(p).count()
  await treats(p).nth(index).click()
  await p.waitForFunction(n => document.querySelectorAll('button[aria-label*="escondid"], button[aria-label^="Hidden "]').length === n, before - 1)
}
async function seed(p, data, storageKey = key) {
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [storageKey, typeof data === 'string' ? data : JSON.stringify(data)])
  await p.reload()
  await ready(p)
}
export async function checkHunt(context) {
  const failures = []
  async function run(name, fn) {
    const errors = []
    const pages = []
    async function open() {
      const p = await context.newPage()
      pages.push(p)
      p.setDefaultTimeout(4500)
      p.on('pageerror', e => errors.push(e.message))
      await visit(p)
      return p
    }
    try {
      const p = await open()
      await p.evaluate(() => localStorage.clear())
      await visit(p)
      await fn(p, open)
      assert.deepEqual(errors, [])
      console.log('OK', name)
    } catch (error) {
      failures.push(name)
      console.error('FALLA', name, error.message.slice(0, 520), errors)
    } finally {
      await Promise.all(pages.map(p => p.close()))
    }
  }
  for (const [date, width, en] of [['2026-12-01', 1440, false], ['2026-10-31', 320, true], ['2026-04-05', 375, false]]) {
    await run('Completar, copiar y reabrir ' + date + ' · ' + width, async p => {
      await p.setViewportSize({ width, height: 760 })
      if (en) await p.evaluate(() => localStorage.setItem('rs-lang', 'en'))
      await visit(p, date)
      assert.equal(await treats(p).count(), 5)
      await pick(p)
      await p.reload()
      await ready(p)
      assert.equal(await treats(p).count(), 4)
      for (let i = 0; i < 4; i++) await pick(p)
      assert.equal(await prize(p).innerText(), '10387814')
      const copy = p.getByRole('button', { name: en ? 'COPY' : 'COPIAR', exact: true })
      await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async value => { window.copied = value } }, configurable: true,
      }))
      await copy.click()
      assert.equal(await p.evaluate(() => window.copied), '10387814')
      await p.getByText(en ? 'COPIED!' : '¡COPIADO!', { exact: true }).waitFor()
      await p.locator('[role=status] button[aria-label]').click()
      await reopen(p).click()
      await prize(p).waitFor()
      await p.reload()
      await ready(p)
      assert.equal(await treats(p).count(), 0)
      await reopen(p).click()
      await prize(p).waitFor()
    })
  }
  await run('Ancho del premio sin fuentes remotas en español e inglés', async p => {
    const overflow = []
    for (const [name, date] of [['navidad', '2026-12-24'], ['halloween', '2026-10-31'], ['pascuas', '2026-04-05']]) {
      await visit(p, date)
      for (const lang of ['es', 'en']) {
        await p.evaluate(value => localStorage.setItem('rs-lang', value), lang)
        await seed(p, { found: ['heroe', 'nosotros', 'redes', 'footer', 'sumate'], done: true }, 'rs-juego-' + name + '-2026')
        await reopen(p).click()
        await prize(p).waitFor()
        await p.locator('[role=status]:has(code)').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
        for (const width of [320, 360, 375, 390]) {
          await p.setViewportSize({ width, height: 760 })
          const right = await p.locator('[role=status] button:not([aria-label])').evaluate(el => el.getBoundingClientRect().right)
          if (right > width) overflow.push([name, lang, width, Math.ceil(right - width)])
        }
      }
    }
    console.log('Desborde [época, idioma, ancho, píxeles]', overflow)
    assert.deepEqual(overflow, [])
  })
  await run('Partida completa guardada sin indicador de fin', async p => {
    await seed(p, { found: ['heroe', 'nosotros', 'redes', 'footer', 'sumate'] })
    assert.ok(await treats(p).count() || await reopen(p).count() || await prize(p).count(), 'Sin objetos y sin premio')
  })
  await run('Introducción, cierre y recarga', async p => {
    const intro = p.getByRole('dialog', { name: /Búsqueda de regalitos/ })
    await intro.getByText('¡A BUSCAR!').click()
    await p.reload()
    await ready(p)
    await p.waitForTimeout(2600)
    assert.equal(await intro.count(), 0)
    assert.equal(await treats(p).count(), 5)
  })
  await run('Teclado y permiso de copiar denegado', async p => {
    await seed(p, { found: ['heroe', 'nosotros', 'redes', 'sumate'], done: false })
    await treats(p).press('Enter')
    await prize(p).waitFor()
    await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new DOMException('Permiso denegado', 'NotAllowedError') } },
    }))
    await p.getByText('COPIAR', { exact: true }).press('Space')
    assert.equal(await prize(p).innerText(), '10387814')
    assert.equal(await p.getByText('¡COPIADO!').count(), 0)
  })
  await run('Fechas límite y prioridad de Malvinas', async p => {
    for (const [date, total] of [['2026-03-28',0], ['2026-03-29',5], ['2026-04-02',0], ['2026-04-06',0],
      ['2026-10-23',0], ['2026-10-24',5], ['2026-11-01',0], ['2026-12-31',5], ['2027-01-01',0]]) {
      await visit(p, date)
      assert.equal(await treats(p).count(), total, date)
    }
  })
  await run('Aislamiento entre años y temporadas', async p => {
    await pick(p)
    await visit(p, '2027-12-24')
    assert.equal(await treats(p).count(), 5)
    await visit(p, '2026-10-25')
    assert.equal(await treats(p).count(), 5)
    await visit(p)
    assert.equal(await treats(p).count(), 4)
  })
  await run('JSON roto, tipos inválidos, duplicados y doble clic', async p => {
    await seed(p, '{')
    assert.equal(await treats(p).count(), 5)
    await seed(p, { found: ['heroe', 'heroe', null, 7], done: 'false' })
    assert.equal(await treats(p).count(), 4)
    await treats(p).first().evaluate(el => { el.click(); el.click() })
    assert.equal(await p.evaluate(k => JSON.parse(localStorage.getItem(k)).found.length, key), 2)
  })
  await run('IDs obsoletos no adelantan el premio', async p => {
    await seed(p, { found: ['viejo', 'heroe', 'nosotros', 'redes'], done: false })
    await pick(p)
    assert.equal(await treats(p).count(), 1)
    assert.equal(await prize(p).count(), 0, 'Se ve el cupón con un objeto pendiente')
  })
  await run('Una pestaña atrasada conserva la partida terminada', async (p, open) => {
    await seed(p, { found: ['heroe', 'nosotros', 'redes'], done: false })
    const other = await open()
    await pick(p)
    await pick(p)
    await prize(p).waitFor()
    if (await treats(other).count()) await pick(other)
    await p.reload()
    await ready(p)
    assert.equal(await reopen(p).count(), 1, 'Se perdió el cupón al volver a cargar')
  })
  await run('Sin almacenamiento ni portapapeles', async p => {
    await p.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('Bloqueado') } })
      Object.defineProperty(navigator, 'clipboard', { value: undefined })
    })
    await visit(p)
    for (let i = 0; i < 5; i++) await pick(p)
    await p.getByText('COPIAR', { exact: true }).click()
    assert.equal(await prize(p).innerText(), '10387814')
    assert.equal(await p.getByText('¡COPIADO!').count(), 0)
  })
  assert.deepEqual(failures, [])
}
