import { put } from '@vercel/blob'
import { COLLECTION_KEYS, type CollectionKey } from '../src/shared/content/collections.js'

/**
 * Contenido editable guardado en Vercel Blob: un JSON por sección en content/<sección>.json.
 * Se lee por URL directa (no con list/head) para no gastar operaciones del plan.
 */
function storeUrl() {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) throw new Error('Falta BLOB_READ_WRITE_TOKEN')
  // el token tiene la forma vercel_blob_rw_<idDelStore>_<secreto>
  return `https://${token.split('_')[3].toLowerCase()}.public.blob.vercel-storage.com`
}

const path = (key: CollectionKey) => `content/${key}.json`

/**
 * Una sección guardada, o null si nunca se guardó desde /admin.
 * Se pide siempre con un parámetro distinto: el CDN del almacenamiento guarda cada archivo hasta 60 s y,
 * sin esto, al recargar el admin (o el sitio) justo después de guardar se veía la versión anterior.
 * La web pública igual queda cubierta por la caché corta de /api/content (ver api/content.ts).
 */
export const readCollection = (key: CollectionKey) => readJson<unknown[]>(path(key))

/** Un JSON del almacenamiento, o null si no existe */
export async function readJson<T>(file: string): Promise<T | null> {
  const res = await fetch(`${storeUrl()}/${file}?v=${Date.now()}`, { cache: 'no-store' })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`No se pudo leer ${file}: ${res.status}`)
  return (await res.json()) as T
}

/** Todas las secciones guardadas (las que nunca se guardaron no aparecen) */
export async function readAll() {
  const entries = await Promise.all(COLLECTION_KEYS.map(async (k) => [k, await readCollection(k)] as const))
  return Object.fromEntries(entries.filter(([, v]) => v !== null))
}

export const writeCollection = (key: CollectionKey, items: unknown[]) => writeJson(path(key), items)

export async function writeJson(file: string, value: unknown) {
  await put(file, JSON.stringify(value), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    // la web pública lo ve actualizado en hasta ~1 minuto
    cacheControlMaxAge: 60,
  })
}
