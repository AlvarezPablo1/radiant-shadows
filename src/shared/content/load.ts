import { COLLECTION_KEYS } from './collections'
import { DEFAULT_CONTENT, type Content } from './content'

const CACHE = 'rs-public-content-v1'

function cached(): Partial<Content> {
  try {
    const data = JSON.parse(localStorage.getItem(CACHE) ?? '{}')
    return Object.fromEntries(COLLECTION_KEYS.filter((key) => Array.isArray(data[key])).map((key) => [key, data[key]]))
  } catch {
    return {}
  }
}

/** Lo último que se vio en este navegador, para arrancar al toque; en la primera visita no hay (null) y hay que esperar */
export function lastSeenContent(): Content | null {
  const previous = cached()
  return Object.keys(previous).length ? { ...DEFAULT_CONTENT, ...previous } : null
}

/** Sólo contenido público. Una lista vacía o eliminada explícitamente reemplaza la copia vieja. */
export async function loadContent(): Promise<Content> {
  const previous = cached()
  try {
    const response = await fetch('/api/content', { signal: AbortSignal.timeout(6000) })
    if (!response.ok) throw new Error('Contenido no disponible')
    const data = await response.json()
    const missing = new Set(response.headers.get('X-Missing-Collections')?.split(','))
    const next: Partial<Content> = {}
    for (const key of COLLECTION_KEYS) {
      const value = missing.has(key) ? previous[key] : data[key]
      if (Array.isArray(value)) Object.assign(next, { [key]: value })
    }
    try {
      localStorage.setItem(CACHE, JSON.stringify(next))
    } catch {
      // La cuota del navegador no debería impedir mostrar el contenido actualizado.
    }
    return { ...DEFAULT_CONTENT, ...next }
  } catch {
    return { ...DEFAULT_CONTENT, ...previous }
  }
}

/** Las traducciones al inglés del contenido (texto en español → inglés). Sin conexión o sin API, ninguna. */
export async function loadTranslations(): Promise<Record<string, string>> {
  try {
    const r = await fetch('/api/translations')
    return r.ok ? ((await r.json()) as Record<string, string>) : {}
  } catch {
    return {}
  }
}
