import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'
// Usar la resolución de TypeScript del proyecto sin levantar un servidor HTTP ni cargar .env.
const vite = await createServer({
  configFile: false, envDir: false, server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  resolve: { alias: { '@vercel/blob': new URL('./blob.mjs', import.meta.url).pathname } },
})
after(() => vite.close())
const load = (path) => vite.ssrLoadModule('/' + path)
const { upcomingMatches, upcomingEvents } = await load('src/shared/calendar/events.ts')
const { todayKey } = await load('src/shared/calendar/dates.ts')
const { loadDoc, newDoc } = await load('src/mediakit/data/doc.ts')
const { DEFAULT_CONTENT } = await load('src/shared/content/content.ts')
const { validationError } = await load('server/validate.ts')
const { readForEditor, writeCollection } = await load('server/content.ts')
const { GET } = await load('api/content.ts')
const { readAgenda, writeAgenda } = await load('server/agenda.ts')
const { files } = await load('tests/blob.mjs')
process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_example_test'

const now = Date.parse('2026-12-14T18:00:00-03:00')
const match = (time) => ({ title: 'RS', date: '2026-12-14', type: 'partido', time })

test('al comenzar un partido se selecciona el siguiente, incluso el mismo día', () => {
  const events = [match('15:00'), match('18:00'), match('21:00'), { ...match('19:00'), type: 'stream' }]
  assert.deepEqual(upcomingMatches(events, 1, now), [match('21:00')])
  assert.equal(upcomingEvents(events, 1, now)[0].type, 'stream')
})

test('un evento sin hora sigue visible hasta la medianoche argentina', () => {
  const end = Date.parse('2026-12-15T03:00:00Z')
  assert.equal(todayKey(end - 1), '2026-12-14')
  assert.equal(upcomingMatches([match()], 1, end - 1).length, 1)
  assert.equal(upcomingMatches([match()], 1, end).length, 0)
  assert.equal(upcomingMatches([match(), match('20:00')], 1, now)[0].time, '20:00')
})

test('los brillos se conservan al reabrir una publicación nueva', () => {
  const doc = newDoc('matchday')
  doc.bg.sparkles = 0.65
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => JSON.stringify(doc) } })
  try {
    assert.equal(loadDoc().bg.sparkles, 0.65)
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})

test('las ocho colecciones originales cumplen los requisitos de escritura', () => {
  for (const [key, rows] of Object.entries(DEFAULT_CONTENT)) assert.equal(validationError(key, rows), null, key)
})

test('se rechazan fechas, horas, categorías, enlaces e identificadores inválidos', () => {
  assert.ok(validationError('events', [{ ...match('10:00'), date: '2026-02-30' }]))
  assert.ok(validationError('events', [match('25:00')]))
  const news = DEFAULT_CONTENT.news[0]
  assert.ok(validationError('news', [{ ...news, category: 'inexistente' }]))
  assert.ok(validationError('news', [{ ...news, title: 5 }]))
  assert.ok(validationError('news', [{ ...news, action: { href: 'sin protocolo' } }]))
  const event = { ...match('10:00'), id: '1' }
  assert.equal(validationError('agenda', [event]), null)
  assert.ok(validationError('agenda', [event, event]))
})

test('una falla en sponsors mantiene el resto de la web y evita cachear la respuesta parcial', async (t) => {
  t.mock.method(console, 'error', () => {})
  t.mock.method(globalThis, 'fetch', async (url) => url.includes('sponsors.json')
    ? new Response(null, { status: 503 }) : Response.json([{ title: 'Actual' }]))
  const r = await GET(new Request('https://local/api/content'))
  assert.equal(r.status, 200)
  assert.equal(r.headers.get('Cache-Control'), 'no-store')
  const data = await r.json()
  assert.equal(data.news[0].title, 'Actual')
  assert.equal(data.sponsors, undefined)
  assert.equal((await GET(new Request('https://local/api/content?fresh=1'))).status, 500)
})

test('la versión evita perder ediciones simultáneas tanto al crear como al modificar', async () => {
  const { versions } = await readForEditor()
  assert.equal(versions.events, 'new')
  const first = await writeCollection('events', [], versions.events)
  assert.equal(first.status, 200)
  assert.equal((await writeCollection('events', [], 'new')).status, 409)
  const { version } = await first.json()
  assert.equal((await writeCollection('events', [match('17:00')], version)).status, 200)
  assert.equal((await writeCollection('events', [], version)).status, 409)
  assert.equal((await writeCollection('events', [], null)).status, 428)
  assert.equal((await readForEditor()).content.events[0].time, '17:00')
})

test('la agenda usa la ruta original y conserva la versión al leer respuestas comprimidas', async () => {
  files.clear()
  assert.deepEqual(await readAgenda(), { items: [], version: 'new' })
  const items = [{ ...match('10:00'), id: '123', type: 'historia' }]
  assert.equal(validationError('agenda', items), null)
  assert.equal((await writeAgenda(items, 'new')).status, 200)
  const [key] = files.keys()
  assert.match(key, /^public\/privado\/agenda-[a-f0-9]{32}\.json$/)
  const saved = files.get(key)
  saved.compressed = true
  assert.deepEqual(await readAgenda(), { items, version: saved.etag })
  assert.equal((await writeAgenda([], saved.etag)).status, 200)
  assert.equal((await writeAgenda(items, saved.etag)).status, 409)
  assert.equal(files.size, 1)
})

test('una traducción automática tardía conserva correcciones manuales y otras entradas', async () => {
  const { writeTranslations } = await load('server/translate.ts')
  await writeTranslations({ Hola: 'Hi' }, 'manual')
  const merged = await writeTranslations({ Hola: 'Hello', Equipo: 'Team' }, 'automatic')
  assert.deepEqual(merged, { Hola: 'Hi', Equipo: 'Team' })
  await Promise.all([writeTranslations({ Día: 'Day' }, 'manual'), writeTranslations({ Noche: 'Night' }, 'automatic')])
  const updated = await writeTranslations({ Hola: 'Hey' }, 'manual')
  assert.deepEqual(updated, { Hola: 'Hey', Equipo: 'Team', Día: 'Day', Noche: 'Night' })
})

test('el cliente confirma un guardado con un solo PUT y muestra los conflictos', async (t) => {
  const { saveList } = await load('src/shared/content/save.ts')
  const send = t.mock.method(globalThis, 'fetch', async (_, init) => {
    assert.equal(init.method, 'PUT')
    if (init.headers['X-Content-Version'] !== 'v1') return Response.json({ error: 'Conflicto' }, { status: 409 })
    return Response.json({ version: 'v2' })
  })
  assert.equal(await saveList('/local', [], 'v1'), 'v2')
  assert.equal(send.mock.callCount(), 1)
  await assert.rejects(saveList('/local', [], 'v0'), /Conflicto/)
})

test('el inicio prioriza el vivo del día y excluye los partidos finalizados', async () => {
  const { featuredMatch } = await load('src/shared/calendar/events.ts')
  const live = { ...match('17:00'), status: 'live' }
  const finished = { ...match('20:00'), status: 'finished' }
  assert.equal(featuredMatch([finished, match('21:00'), live], now), live)
  assert.equal(featuredMatch([finished, match('21:00')], now).time, '21:00')
  assert.equal(featuredMatch([live], now + 86400000), undefined)
})

test('la caché pública respeta listas vacías y recupera sólo las secciones fallidas', async (t) => {
  const { loadContent } = await load('src/shared/content/load.ts')
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  let value = null
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: () => value, setItem: (_, next) => { value = next },
  } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  const replies = [
    Response.json({ news: [{ title: 'Actual' }], sponsors: [{ name: 'Marca' }] }),
    Response.json({ sponsors: [] }, { headers: { 'X-Missing-Collections': 'news' } }),
    new Response(null, { status: 500 }),
    Response.json({}),
  ]
  t.mock.method(globalThis, 'fetch', async () => replies.shift())
  await loadContent()
  assert.equal((await loadContent()).news[0].title, 'Actual')
  const offline = await loadContent()
  assert.equal(offline.news[0].title, 'Actual')
  assert.deepEqual(offline.sponsors, [])
  assert.deepEqual((await loadContent()).news, DEFAULT_CONTENT.news)
})

test('el sitemap excluye noticias vencidas y herramientas del staff', async (t) => {
  const { GET } = await load('api/publicaciones.ts')
  t.mock.method(globalThis, 'fetch', async () => Response.json([{ id: 'nueva' }, { id: 'cerrada', until: '2020-01-01' }]))
  const result = await GET(new Request('https://local/api/publicaciones?format=sitemap'))
  const xml = await result.text()
  assert.equal(result.status, 200)
  assert.match(xml, /noticias\/nueva/)
  assert.doesNotMatch(xml, /cerrada|\/agenda|\/admin|\/mediakit/)
})

test('los metadatos de noticias escapan texto editorial y generan un enlace canónico', async () => {
  const { metadata } = await load('server/seo.ts')
  const html = metadata('<title>RS</title>', undefined, { id: 'nueva', title: 'RS & "equipo"', summary: '</script><b>' })
  assert.match(html, /rel="canonical" href="https:\/\/radiantshadows.com.ar\/noticias\/nueva"/)
  assert.match(html, /property="og:type" content="article"/)
  assert.match(html, /name="twitter:card"/)
  assert.doesNotMatch(html, /<b>/)
})

test('los filtros conservan el índice original y consideran el equipo predeterminado', async () => {
  const { matchingRows, duplicate, revisionIndex } = await load('src/admin/lib/collection.ts')
  const { SCHEMAS } = await load('src/admin/schemas.ts')
  const schema = SCHEMAS.find((s) => s.key === 'players')
  const rows = [{ name: 'Pedro', team: 'Game Changers' }, { name: 'José', role: 'Duelista' }]
  assert.deepEqual(matchingRows(schema, rows, 'duelista JOSE', 'Masculino'), [1])
  assert.equal(revisionIndex(rows, rows[1]), 1)
  assert.equal(revisionIndex([...rows, rows[1]], rows[1]), null)
  const news = { id: 'abc', title: 'Partido', featured: true, until: '2026-01-02' }
  const copy = duplicate({ key: 'news' }, news)
  assert.notEqual(copy.id, news.id)
  assert.equal(copy.featured, undefined)
  assert.equal(copy.until, undefined)
  assert.equal(news.featured, true)
  const event = duplicate({ key: 'events' }, { ...match('18:00'), status: 'finished' })
  assert.equal(event.date, undefined)
  assert.equal(event.status, undefined)
})

test('el mediakit genera capas válidas para cada plantilla, equipo y formato', async (t) => {
  const { POST_TYPES } = await load('src/mediakit/data/postTypes.ts')
  const { designsFor } = await load('src/mediakit/data/designs.ts')
  const { buildLayout } = await load('src/mediakit/data/layouts.ts')
  const { rostersFrom } = await load('src/mediakit/data/roster.ts')
  const { FORMAT_IDS } = await load('src/mediakit/types.ts')
  const rosters = rostersFrom(DEFAULT_CONTENT, {})
  let count = 0
  for (const { id } of POST_TYPES) {
    for (const [team, roster] of Object.entries(rosters)) {
      const doc = newDoc(id, team)
      for (const variant of designsFor(id, doc.fields)) {
        for (const format of FORMAT_IDS) {
          const label = [id, team, variant, format].join(' · ')
          const layers = buildLayout({ ...doc, variant }, roster, format)
          assert.ok(layers.length || variant === 11, label)
          assert.equal(new Set(layers.map((layer) => layer.id)).size, layers.length, label)
          for (const layer of layers) assert.ok([layer.x, layer.y, layer.width].every(Number.isFinite), label)
          count++
        }
      }
    }
  }
  t.diagnostic(`${count} combinaciones verificadas`)
})
