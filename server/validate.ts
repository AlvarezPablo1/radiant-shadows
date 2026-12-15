import { AGENDA_TYPES } from '../src/agenda/categories.js'
import type { CollectionKey } from '../src/shared/content/collections.js'
import { NEWS_CATEGORIES } from '../src/shared/content/news.js'
import { EVENT_TYPES } from '../src/shared/content/events.js'

type Section = CollectionKey | 'agenda'
type Row = Record<string, unknown>
const required: Record<Section, string[]> = {
  news: ['id', 'category', 'title', 'summary'],
  events: ['title', 'date', 'type'],
  agenda: ['id', 'title', 'date', 'type'],
  achievements: ['result', 'tournament', 'team'],
  players: ['name'],
  coaches: ['name'],
  staff: ['name', 'nick', 'role'],
  creators: ['name', 'nick', 'role'],
  sponsors: ['name', 'logo'],
}

const isObject = (value: unknown): value is Row => !!value && typeof value === 'object' && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string' && !!value.trim()
const isDate = (value: unknown) => isText(value) && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value

function isLink(value: unknown) {
  if (!isText(value)) return false
  try {
    const url = new URL(value, 'https://local.invalid')
    return ['http:', 'https:'].includes(url.protocol) && (value.startsWith('/') || /^https?:\/\//i.test(value))
  } catch {
    return false
  }
}

function validField(key: string, value: unknown): boolean {
  switch (key) {
    case 'featured': case 'showRoster': case 'done': return typeof value === 'boolean'
    case 'age': case 'place': case 'photoScale': return typeof value === 'number' && Number.isFinite(value)
    case 'status': return value === 'live' || value === 'finished'
    case 'time': return isText(value) && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
    case 'until': return isDate(value)
    case 'link': case 'url': case 'tracker': case 'instagram': case 'twitch': case 'x':
    case 'logo': case 'photo': case 'image': case 'imageWide': return isLink(value)
    case 'action': return isObject(value) && (value.href === 'contacto' || isLink(value.href))
      && (value.label === undefined || typeof value.label === 'string')
    default: return typeof value === 'string'
  }
}

/** Devuelve la fila que hay que corregir sin descartar el resto de la edición. */
export function validationError(section: Section, items: unknown[]): string | null {
  const ids = new Set<string>()
  for (const [index, row] of items.entries()) {
    const error = (field: string) => `Fila ${index + 1}: revisá el campo ${field}.`
    if (!isObject(row)) return `Fila ${index + 1} inválida.`
    for (const key of required[section]) if (!isText(row[key])) return error(key)
    for (const [key, value] of Object.entries(row)) if (!validField(key, value)) return error(key)
    if (isText(row.id)) {
      if (ids.has(row.id)) return error('id (repetido)')
      ids.add(row.id)
    }
    if (section === 'news' && !Object.hasOwn(NEWS_CATEGORIES, String(row.category))) return error('category')
    if (section === 'achievements' && (!Number.isInteger(row.place) || Number(row.place) < 1)) return error('place')
    if ((section === 'events' || section === 'agenda') && !isDate(row.date)) return error('date')
    if (section === 'events' && !Object.hasOwn(EVENT_TYPES, String(row.type))) return error('type')
    if (section === 'agenda' && !Object.hasOwn(AGENDA_TYPES, String(row.type))) return error('type')
  }
  return null
}
