import type { Item } from './item'
import type { CollectionSchema } from '../schemas'

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export function filterField(schema: CollectionSchema) {
  switch (schema.key) {
    case 'news': return 'category'
    case 'events': return 'type'
    case 'players': case 'coaches': case 'achievements': return 'team'
    case 'creators': case 'staff': return 'role'
    default: return ''
  }
}

export function filterValue(item: Item, field: string) {
  return String(item[field] ?? (field === 'team' ? 'Masculino' : ''))
}

/** Conservar los índices de la lista completa para editar y borrar con filtros activos. */
export function matchingRows(schema: CollectionSchema, items: Item[], query: string, value: string) {
  const field = filterField(schema)
  const words = normalize(query).split(/\s+/)
  return items.flatMap((item, index) => {
    if (value && filterValue(item, field) !== value) return []
    const text = normalize([schema.title(item), schema.subtitle(item), item.summary, item.realName, item.description, item.opponent].join(' '))
    return words.every((word) => text.includes(word)) ? [index] : []
  })
}

export function duplicate(schema: CollectionSchema, item: Item): Item {
  const next = { ...item }
  if (schema.key === 'news') {
    next.id = crypto.randomUUID()
    delete next.featured
    delete next.until
    next.title = `Copia de ${item.title}`
  } else if (schema.key === 'events') {
    delete next.date
    delete next.status
  }
  return next
}

export interface Revision {
  id: string
  date: number
  kind: 'Borrador' | 'Papelera' | 'Historial'
  item: Item
  /** Estado de la fila al guardar. Si cambió, no se reemplaza automáticamente. */
  original?: Item
}

export function revision(entry: Omit<Revision, 'id' | 'date'>): Revision {
  return { ...entry, id: crypto.randomUUID(), date: Date.now() }
}

export function readRevisions(key: string): Revision[] {
  try {
    const rows = JSON.parse(localStorage.getItem('rs-admin-v1-' + key) ?? '[]')
    return Array.isArray(rows) ? rows.filter((r) => r?.item && r.id && r.kind) : []
  } catch {
    return []
  }
}

export function storeRevisions(key: string, rows: Revision[]) {
  const counts = { Papelera: 0, Historial: 0 }
  const kept = rows.filter((row) => row.kind === 'Borrador' || ++counts[row.kind] <= 25)
  localStorage.setItem('rs-admin-v1-' + key, JSON.stringify(kept))
  return kept
}

export function revisionIndex(rows: Item[], original?: Item) {
  if (!original) return null
  const matches = rows.flatMap((row, i) => JSON.stringify(row) === JSON.stringify(original) ? [i] : [])
  return matches.length === 1 ? matches[0] : null
}
