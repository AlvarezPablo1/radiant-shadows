import type { CollectionKey } from './collections.js'

/**
 * Campos de cada sección que se traducen al inglés (los nombres, links y fotos quedan igual).
 * Sin imports de valores a propósito: también lo usan las funciones del servidor (api/).
 * "action.label" es un campo dentro de otro.
 */
export const TRANSLATABLE: Record<CollectionKey, string[]> = {
  news: ['title', 'summary', 'date', 'action.label'],
  players: ['role'],
  coaches: ['role'],
  staff: ['role'],
  creators: ['role'],
  achievements: ['result', 'team', 'when'],
  events: ['title', 'description', 'team'],
  sponsors: [],
}

type Obj = Record<string, unknown>

const get = (item: Obj, path: string) => path.split('.').reduce<unknown>((v, k) => (v && typeof v === 'object' ? (v as Obj)[k] : undefined), item)

function set(item: Obj, path: string, value: string): Obj {
  const [head, ...rest] = path.split('.')
  if (!rest.length) return { ...item, [head]: value }
  return { ...item, [head]: set((item[head] ?? {}) as Obj, rest.join('.'), value) }
}

/** Los textos a traducir de una sección (sin repetidos ni vacíos) */
export function textsOf(key: CollectionKey, items: unknown[]): string[] {
  const out = new Set<string>()
  for (const item of items) {
    for (const path of TRANSLATABLE[key]) {
      const v = get(item as Obj, path)
      if (typeof v === 'string' && v.trim()) out.add(v.trim())
    }
  }
  return [...out]
}

/** La sección con sus textos pasados por `tr` (lo que no tiene traducción queda como está) */
export function translateItems<T>(key: CollectionKey, items: T[], tr: (es: string) => string): T[] {
  return items.map((item) => {
    let next = item as Obj
    for (const path of TRANSLATABLE[key]) {
      const v = get(next, path)
      if (typeof v === 'string' && v.trim()) next = set(next, path, tr(v.trim()))
    }
    return next as T
  })
}
