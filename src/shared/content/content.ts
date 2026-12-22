import type { CollectionKey } from './collections'
import type { Achievement } from './achievements'
import type { CalendarEvent } from './events'
import type { NewsItem } from './news'
import type { Person } from './people'
import type { Member } from './rosters'
import type { Sponsor } from './sponsors'

/** Todo el contenido editable desde /admin, una lista por sección */
export interface Content extends Record<CollectionKey, unknown[]> {
  news: NewsItem[]
  players: Member[]
  coaches: Member[]
  staff: Person[]
  creators: Person[]
  achievements: Achievement[]
  events: CalendarEvent[]
  sponsors: Sponsor[]
}

/** Contenido vacío: todo lo que se ve sale de /admin (la web espera a tenerlo antes de mostrarse) */
export const DEFAULT_CONTENT: Content = { news: [], players: [], coaches: [], staff: [], creators: [], achievements: [], events: [], sponsors: [] }
