import { DEFAULT_CONTENT, type Content } from './content'

/** Lo guardado desde /admin, completado con el contenido del código. Sin conexión o sin API (npm run dev) devuelve el del código. */
export async function loadContent(): Promise<Content> {
  try {
    const r = await fetch('/api/content')
    if (!r.ok) return DEFAULT_CONTENT
    return { ...DEFAULT_CONTENT, ...((await r.json()) as Partial<Content>) }
  } catch {
    return DEFAULT_CONTENT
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
