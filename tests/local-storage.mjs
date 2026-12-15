import assert from 'node:assert/strict'

export async function checkStorage(page) {
  await page.evaluate(async () => {
    function connect(name) {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open(name)
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
    }
    function done(tx) {
      return new Promise((resolve, reject) => {
        tx.oncomplete = resolve
        tx.onabort = () => reject(tx.error)
      })
    }
    const media = await connect('rs-creator')
    const keys = ['photo-removed', 'photo-new', 'img-version', 'img-trash', 'logo-keep', 'cut-pending', 'bg-library', 'font-test']
    const tx = media.transaction('assets', 'readwrite')
    for (const k of keys) tx.objectStore('assets').put(new Blob(['test'], { type: 'image/png' }), k)
    await done(tx)
    media.close()
    const db = await connect('rs-projects')
    const edit = db.transaction('designs', 'readwrite')
    const cursor = edit.objectStore('designs').openCursor()
    cursor.onsuccess = () => {
      const row = cursor.result
      if (!row) return
      if (row.value.trash) {
        const p = row.value
        p.doc.fields.rivalLogo = 'idb:img-trash'
        p.versions.push({ doc: { ...p.doc, fields: { rivalLogo: 'idb:img-version' } }, format: 'story', tweaks: {}, date: Date.now() })
        row.update(p)
      }
      row.continue()
    }
    await done(edit)
    db.close()
    localStorage.setItem('rs-logos-v1', JSON.stringify(['idb:logo-keep']))
    localStorage.setItem('rs-project-pending-test', JSON.stringify({ src: 'idb:cut-pending' }))
    localStorage.setItem('rs-unused-images-v1', JSON.stringify({ at: 0, unused: Object.fromEntries(
      keys.filter(k => k !== 'photo-new').map(k => [k, Date.now() - 8 * 86400000])) }))
  })
  const keys = () => page.evaluate(() => new Promise(resolve => {
    const db = indexedDB.open('rs-creator')
    db.onsuccess = () => {
      const req = db.result.transaction('assets').objectStore('assets').getAllKeys()
      req.onsuccess = () => { db.result.close(); resolve(req.result) }
    }
  }))
  const extra = await page.context().newPage()
  await extra.goto(page.url())
  await extra.locator('canvas').first().waitFor()
  assert((await keys()).includes('photo-removed'))
  await extra.close()
  await page.reload()
  await page.locator('canvas').first().waitFor()
  const after = await keys()
  assert(!after.includes('photo-removed'))
  for (const k of ['photo-new', 'img-version', 'img-trash', 'logo-keep', 'cut-pending', 'bg-library', 'font-test']) assert(after.includes(k), k)
  console.log('Mediakit · limpieza diferida y protección de versiones, papelera, borradores y bibliotecas')
}
