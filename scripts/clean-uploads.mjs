// Sólo los dos almacenes del proyecto. Usar la identidad OIDC de Vercel.
// Sin --apply sólo se consulta el inventario y las referencias.
import { list, del } from '@vercel/blob'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const stores = ['store_DtdW0h7vSRJ4iF5w', 'store_PTxaCGTw9C0Awr7w']
const apply = process.argv[2] === '--apply'
delete process.env.BLOB_READ_WRITE_TOKEN
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const host = id => id.slice(6).toLowerCase() + '.public.blob.vercel-storage.com'
const sources = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { encoding: 'utf8' }).split('\0')
const code = (await Promise.all(sources.filter(p => /\.(tsx?|jsx?|mjs|json|css|html|md)$/.test(p))
  .map(p => readFile(p, 'utf8').catch(e => { if (e.code !== 'ENOENT') throw e; return '' })))).join('\n')

async function inventory(storeId) {
  const files = []
  let cursor
  do {
    const page = await list({ storeId, cursor, limit: 1000 })
    for (const b of page.blobs) {
      assert.equal(new URL(b.url).hostname, host(storeId))
      files.push({ ...b, storeId })
    }
    cursor = page.cursor
    assert(!page.hasMore || cursor)
  } while (cursor)
  assert(files.some(b => b.pathname === 'content/news.json'))
  return files
}

async function fetchFresh(url) {
  const response = await fetch(url + '?fresh=1&v=' + Date.now(), { cache: 'no-store', redirect: 'error' })
  assert(response.ok && !response.headers.get('x-missing-collections'))
  return response
}

async function inspect() {
  const files = (await Promise.all(stores.map(inventory))).flat()
  const docs = files.filter(b => b.pathname.endsWith('.json'))
  const uploads = files.filter(b => /^uploads\/[\w.-]+\.(png|webp|gif|jpe?g)$/i.test(b.pathname))
  const urls = [...docs.map(b => b.url), 'https://radiantshadows.com.ar/api/content']
  const contents = await Promise.all(urls.map(async url => JSON.stringify(await (await fetchFresh(url)).json())))
  const refs = [code, ...contents].join('\n')
  const candidates = uploads.filter(b => !refs.includes(b.pathname.slice(8)) && Date.now() - b.uploadedAt.getTime() > 86400000)
  for (const id of stores) {
    const count = items => items.filter(b => b.storeId === id).length
    console.log(id === stores[0] ? 'Producción' : 'Pruebas', { files: count(files), docs: count(docs), uploads: count(uploads), candidates: count(candidates) })
  }
  console.log('PNG de jugadores en uso', [...new Set(refs.match(/brand\/players\/[a-z]+\.png/g))])
  console.log('Sin referencias con menos de 24 horas', uploads.filter(b => !refs.includes(b.pathname.slice(8)) && !candidates.includes(b)).length)
  console.log('Bytes a retirar', candidates.reduce((n, b) => n + b.size, 0))
  return { candidates, uploads, docs }
}

const before = await inspect()
if (apply && before.candidates.length) {
  const dir = 'backups.local/' + new Date().toISOString().replace(/:/g, '-')
  await mkdir(dir, { recursive: true, mode: 0o700 })
  const manifest = []
  for (const b of before.candidates) {
    assert(b.etag)
    const response = await fetchFresh(b.url)
    const bytes = Buffer.from(await response.arrayBuffer())
    assert.equal(bytes.length, b.size)
    const digest = hash(bytes)
    const file = dir + '/' + digest
    if (!manifest.some(m => m.digest === digest)) await writeFile(file, bytes, { flag: 'wx', mode: 0o600 })
    assert.equal(hash(await readFile(file)), digest)
    manifest.push({ ...b, digest, type: response.headers.get('content-type') })
  }
  await writeFile(dir + '/manifest.json', JSON.stringify(manifest, null, 2), { flag: 'wx', mode: 0o600 })
  console.log('Copia verificada', dir)
  const fresh = await inspect()
  for (const b of before.candidates) {
    assert(fresh.candidates.some(f => f.url === b.url && b.etag === f.etag))
  }
  for (const b of before.candidates) await del(b.url, { storeId: b.storeId, ifMatch: b.etag })
  const after = await inspect()
  for (const b of before.uploads) assert.equal(after.uploads.some(f => f.url === b.url), !before.candidates.includes(b))
  for (const b of before.docs) assert(after.docs.some(f => f.url === b.url && f.etag === b.etag))
  console.log('Inventario verificado')
}
