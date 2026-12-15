import { idbKeys, removeImages } from '../lib/idb'
import { visitDesigns } from './store'

const DAY = 86400000
const stateKey = 'rs-unused-images-v1'
const lock = 'rs-mediakit-session'

function collect(value: unknown, used: Set<string>) {
  if (typeof value === 'string' && value.startsWith('idb:')) used.add(value.slice(4))
  else if (value && typeof value === 'object') for (const child of Object.values(value)) collect(child, used)
}

// Las claves bg- son la biblioteca de fondos. Tampoco se purgan fuentes ni claves desconocidas.
async function sweep() {
  const now = Date.now()
  const previous = JSON.parse(localStorage.getItem(stateKey) ?? '{"at":0,"unused":{}}')
  if (now - previous.at < DAY) return
  const keys = (await idbKeys()).filter(k => /^(img|photo|logo|cut)-[a-z0-9]+$/.test(k))
  const used = new Set<string>()
  for (const key of Object.keys(localStorage)) {
    if (['rs-doc-v1', 'rs-roster-tweaks-v1', 'rs-logos-v1'].includes(key) || key.startsWith('rs-project-pending-')) {
      collect(JSON.parse(localStorage.getItem(key)!), used)
    }
  }
  if (keys.length) await visitDesigns(project => {
    if (!project.doc || !Array.isArray(project.versions)) throw new Error('Proyecto incompleto')
    collect(project, used)
  })
  const unused: Record<string, number> = {}
  const expired: string[] = []
  for (const key of keys) {
    if (used.has(key)) continue
    const since = previous.unused[key]
    if (Number.isFinite(since) && since > 0 && now - since >= 7 * DAY) expired.push(key)
    else unused[key] = Number.isFinite(since) && since > 0 ? since : now
  }
  await removeImages(expired)
  localStorage.setItem(stateKey, JSON.stringify({ at: now, unused }))
}

/** Antes de montar el editor no hay historial de deshacer en memoria. Un bloqueo
 * compartido durante la sesión impide que otra pestaña limpie mientras se edita. */
export async function prepareStorage() {
  if (!navigator.locks) return
  try {
    await navigator.locks.request(lock, { ifAvailable: true }, async granted => {
      if (granted) await sweep()
    })
  } catch {
    // Ante una lectura incompleta se conserva todo y se reintenta en el próximo inicio.
  }
  await new Promise<void>(ready => {
    void navigator.locks.request(lock, { mode: 'shared' }, () => {
      ready()
      // El navegador libera el bloqueo cuando se destruye este documento.
      return new Promise<void>(() => {})
    }).catch(() => ready())
  })
}
