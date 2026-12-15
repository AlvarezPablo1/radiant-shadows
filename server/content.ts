import { storeUrl, readVersioned, saveVersioned } from './versioned.js'
import { COLLECTION_KEYS, type CollectionKey } from '../src/shared/content/collections.js'

/**
 * Contenido editable guardado en Vercel Blob: un JSON por sección en content/<sección>.json.
 * Se lee por URL directa (no con list/head) para no gastar operaciones del plan.
 */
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
  const results = await Promise.allSettled(COLLECTION_KEYS.map(readCollection))
  const content: Partial<Record<CollectionKey, unknown[]>> = {}
  const failed: CollectionKey[] = []
  results.forEach((result, index) => {
    const key = COLLECTION_KEYS[index]
    if (result.status === 'rejected' || (result.value !== null && !Array.isArray(result.value))) {
      failed.push(key)
    } else if (result.value !== null) content[key] = result.value
  })
  return { content, failed }
}

/** El editor requiere una lectura completa con versiones para poder guardar. */
export async function readForEditor() {
  const entries = await Promise.all(COLLECTION_KEYS.map(async (key) => [key, await readVersioned(path(key))] as const))
  return {
    content: Object.fromEntries(entries.filter(([, v]) => v.items !== null).map(([k, v]) => [k, v.items])),
    versions: Object.fromEntries(entries.map(([k, v]) => [k, v.version])),
  }
}

export const writeCollection = (key: CollectionKey, items: unknown[], version: string | null) =>
  saveVersioned(path(key), items, version)
