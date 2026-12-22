import { todayKey } from '../shared/calendar/dates'
import type { CollectionKey } from '../shared/content/collections'
import { COUNTRIES } from '../shared/content/countries'
import { EVENT_TYPES } from '../shared/content/events'
import { NEWS_CATEGORIES } from '../shared/content/news'
import { RANKS } from '../shared/content/ranks'
import { SIXTH_PLAYER, hasSubRole } from '../shared/content/rosters'
import type { Item } from './lib/item'

export interface FieldDef {
  key: string
  label: string
  type: 'text' | 'textarea' | 'number' | 'date' | 'time' | 'select' | 'url' | 'image' | 'checkbox' | 'link'
  options?: { value: string; label: string }[]
  required?: boolean
  placeholder?: string
  help?: string
  step?: number
  /** quitar el fondo al subir: true para fotos de personas, 'logo' para logos (puede depender del elemento, p. ej. de la categoría) */
  cutout?: boolean | 'logo' | ((item: Item) => boolean)
  /** el campo sólo se muestra (y se guarda) cuando esto da true */
  showIf?: (item: Item) => boolean
}

export interface CollectionSchema {
  key: CollectionKey
  /** nombre de la sección en el menú */
  label: string
  /** "una noticia", "un jugador"… para los botones */
  singular: string
  description: string
  fields: FieldDef[]
  title: (item: Item) => string
  subtitle: (item: Item) => string
  image?: (item: Item) => string | undefined
  /** elemento nuevo con valores por defecto */
  blank: () => Item
  /** dónde queda un elemento al guardarlo (index: su lugar si se estaba editando, null si es nuevo); por defecto, los nuevos al final */
  arrange?: (items: Item[], saved: Item, index: number | null) => Item[]
}

const opts = (values: string[]) => values.map((v) => ({ value: v, label: v }))
const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v))
const join = (...parts: unknown[]) => parts.map(str).filter(Boolean).join(' · ')
/** fecha de hoy AAAA-MM-DD (hora local) */
/** en la lista del admin: avisa si la noticia ya cerró (no se ve en el sitio) o hasta cuándo sigue */
const closedLabel = (until: unknown) => (typeof until !== 'string' || !until ? '' : until < todayKey() ? 'Cerrada: ya no se ve en el sitio' : `Hasta el ${until.split('-').reverse().join('/')}`)

/**
 * Lugar de una noticia al guardarla: la principal va primera (y la que lo era deja de serlo);
 * una nueva, o la que dejó de ser principal, va segunda; las demás quedan donde estaban.
 */
function arrangeNews(items: Item[], saved: Item, index: number | null): Item[] {
  const rest = items.filter((_, i) => i !== index)
  if (saved.featured) return [saved, ...rest.map((it) => (it.featured ? { ...it, featured: undefined } : it))]
  const wasFeatured = index !== null && !!items[index]?.featured
  if (index === null || wasFeatured) return [...rest.slice(0, 1), saved, ...rest.slice(1)]
  return items.map((it, i) => (i === index ? saved : it))
}

/** las noticias de comunidad no llevan placa con nombre ni fecha de cierre */
const notCommunity = (i: Item) => i.category !== 'comunidad'

const TEAMS = opts(['Masculino', 'Game Changers'])
const GAME_ROLES = ['Duelista', '2nd duelista', 'Iniciador', 'Controlador', 'Centinela', 'Flex', 'IGL']
const PLAYER_ROLES = opts([...GAME_ROLES, SIXTH_PLAYER])
/** el 6to player y el IGL también tienen su rol en el juego */
const subRole: FieldDef = { key: 'subRole', label: 'Rol en el juego', type: 'select', options: opts(GAME_ROLES.filter((r) => r !== 'IGL')), help: 'Se muestra junto al rol, por ejemplo "IGL · Controlador"', showIf: (i) => hasSubRole(str(i.role)) }
const nationality: FieldDef = { key: 'nationality', label: 'Nacionalidad', type: 'select', options: opts(COUNTRIES.map((c) => c.name)) }
const rank: FieldDef = { key: 'rank', label: 'Rango', type: 'select', options: opts([...RANKS].reverse()), help: 'El que figura en su perfil de tracker.gg' }
const age: FieldDef = { key: 'age', label: 'Edad', type: 'number' }
const photo: FieldDef = { key: 'photo', label: 'Foto', type: 'image', cutout: true, help: 'Al subirla se le quita el fondo sola, para que quede igual a las demás' }
const tracker: FieldDef = { key: 'tracker', label: 'Perfil de tracker.gg', type: 'url', placeholder: 'https://tracker.gg/valorant/profile/…', help: 'Opcional. El link a su perfil' }
const photoScale: FieldDef = {
  key: 'photoScale',
  label: 'Tamaño de la foto',
  type: 'number',
  step: 0.01,
  placeholder: '1',
  help: 'Dejalo en 1. Si en la foto de grupo se ve más grande que el resto, bajalo un poco (por ejemplo, 0.9)',
}

/** Jugadores y cuerpo técnico del roster masculino comparten forma */
const memberFields = (role: FieldDef, extra: FieldDef[] = [], rankField = rank): FieldDef[] => [
  { key: 'team', label: 'Equipo', type: 'select', required: true, options: TEAMS, help: 'En qué página aparece: Masculino o Game Changers' },
  { key: 'name', label: 'Nick (nombre en el juego)', type: 'text', required: true },
  { key: 'realName', label: 'Nombre y apellido', type: 'text', help: 'Opcional' },
  role,
  ...extra,
  rankField,
  nationality,
  age,
  photo,
  photoScale,
  tracker,
  { key: 'instagram', label: 'Instagram', type: 'url', placeholder: 'https://www.instagram.com/…', help: 'Opcional. Se usa para etiquetarlo en los textos para redes' },
  { key: 'x', label: 'X (Twitter)', type: 'url', placeholder: 'https://x.com/…', help: 'Opcional' },
]

/** Staff y creadores comparten forma */
const personFields: FieldDef[] = [
  { key: 'role', label: 'Puesto', type: 'text', required: true, placeholder: 'CEO, Community Manager…' },
  { key: 'nick', label: 'Apodo', type: 'text', required: true },
  { key: 'name', label: 'Nombre y apellido', type: 'text', required: true },
  age,
  photo,
  { key: 'instagram', label: 'Instagram', type: 'url', placeholder: 'https://www.instagram.com/…', help: 'Opcional' },
  { key: 'x', label: 'X (Twitter)', type: 'url', placeholder: 'https://x.com/…', help: 'Opcional' },
  { key: 'twitch', label: 'Twitch', type: 'url', placeholder: 'https://www.twitch.tv/…', help: 'Opcional' },
]

export const SCHEMAS: CollectionSchema[] = [
  {
    key: 'news',
    label: 'Noticias',
    singular: 'una noticia',
    description: 'Las noticias del sitio. La principal se ve grande arriba de todo y las nuevas se agregan justo debajo; podés arrastrarlas para cambiar el orden. Las que tienen fecha de fin desaparecen solas ese día, y las de tryouts también se ven en la página de inicio.',
    fields: [
      { key: 'category', label: 'Tipo de noticia', type: 'select', required: true, options: Object.entries(NEWS_CATEGORIES).map(([value, c]) => ({ value, label: c.label })) },
      { key: 'title', label: 'Título', type: 'text', required: true },
      { key: 'summary', label: 'Texto corto', type: 'textarea', required: true, help: 'Una o dos líneas que se leen debajo del título' },
      { key: 'featured', label: 'Mostrarla como noticia principal', type: 'checkbox', help: 'Se ve grande, arriba de todo. Puede haber una sola: si marcás esta, la anterior pasa a ser una noticia común' },
      { key: 'date', label: 'Fecha', type: 'text', placeholder: 'Noviembre 2026', help: 'Opcional. Se escribe como querés que se lea, por ejemplo "Noviembre 2026"' },
      {
        key: 'image',
        label: 'Imagen',
        type: 'image',
        cutout: (i) => i.category !== 'comunidad',
        help: 'Opcional. Medida ideal: 1600 × 800. Si es la foto de una persona sin fondo, se arma la tarjeta con su nombre grande',
      },
      {
        key: 'imageWide',
        label: 'Imagen para cuando es la principal',
        type: 'image',
        help: 'Opcional. Más ancha que la de arriba: medida ideal 1800 × 600. Si no subís ninguna, se usa la de arriba',
      },
      { key: 'person', label: 'Nombre grande sobre la foto', type: 'text', placeholder: 'Skull', help: 'Opcional. Si lo dejás vacío, se usa el nombre del jugador de la foto', showIf: notCommunity },
      { key: 'showRoster', label: 'Mostrar la foto de todo el equipo masculino en vez de una imagen', type: 'checkbox' },
      { key: 'until', label: 'Fecha en que deja de mostrarse', type: 'date', help: 'Opcional. Ese día la noticia desaparece sola del sitio', showIf: notCommunity },
      { key: 'action.href', label: 'Botón (opcional): a dónde lleva', type: 'link', help: 'Elegí una página del sitio, el formulario de contacto o pegá el link de otra página' },
      { key: 'action.label', label: 'Botón: qué dice', type: 'text', placeholder: 'Ver más' },
    ],
    title: (i) => str(i.title),
    subtitle: (i) => join(i.featured ? 'Principal' : '', NEWS_CATEGORIES[i.category as keyof typeof NEWS_CATEGORIES]?.label, i.date, closedLabel(i.until)),
    image: (i) => str(i.image) || undefined,
    blank: () => ({ id: Date.now().toString(36), category: 'competencia' }),
    arrange: arrangeNews,
  },
  {
    key: 'events',
    label: 'Calendario',
    singular: 'un evento',
    description: 'Los partidos y eventos del calendario. Los partidos que vienen también se ven en la página de inicio, con cuenta regresiva.',
    fields: [
      { key: 'date', label: 'Día', type: 'date', required: true },
      { key: 'time', label: 'Hora (Argentina)', type: 'time' },
      { key: 'title', label: 'Título', type: 'text', required: true, placeholder: 'Premier · Fecha 3', help: 'Por ejemplo, el torneo y la fecha' },
      { key: 'type', label: 'Tipo', type: 'select', required: true, options: Object.entries(EVENT_TYPES).map(([value, t]) => ({ value, label: t.label })) },
      {
        key: 'status', label: 'Estado del partido', type: 'select', showIf: (item) => ['partido', 'torneo'].includes(String(item.type)),
        options: [{ value: 'live', label: 'En vivo' }, { value: 'finished', label: 'Finalizado' }],
        help: 'Dejalo sin marcar para usar el horario programado. El estado en vivo aparece en el inicio durante el día del partido.',
      },
      { key: 'team', label: 'Equipo', type: 'select', options: TEAMS, help: 'Opcional' },
      { key: 'opponent', label: 'Rival', type: 'text', help: 'Opcional. Si lo completás, se muestra "RS vs (rival)"' },
      { key: 'description', label: 'Detalles', type: 'textarea', help: 'Opcional' },
      { key: 'link', label: 'Link (transmisión, cuadro del torneo…)', type: 'url', help: 'Opcional' },
    ],
    title: (i) => (i.opponent ? `RS vs ${str(i.opponent)}` : str(i.title)),
    subtitle: (i) => join(i.date, i.time && `${str(i.time)} hs`, EVENT_TYPES[i.type as keyof typeof EVENT_TYPES]?.label, i.team),
    blank: () => ({ type: 'partido' }),
  },
  {
    key: 'achievements',
    label: 'Logros',
    singular: 'un logro',
    description: 'Los logros de los equipos. El color depende del puesto: 1° oro, 2° plata, 3° bronce. En la página de inicio se ven los dos mejores.',
    fields: [
      { key: 'place', label: 'Puesto (número)', type: 'number', required: true, placeholder: '1' },
      { key: 'result', label: 'Cómo les fue', type: 'text', required: true, placeholder: 'Campeones, Subcampeones, 4to puesto…' },
      { key: 'tournament', label: 'Torneo', type: 'text', required: true },
      { key: 'organizer', label: 'Quién lo organizó', type: 'text', help: 'Opcional' },
      { key: 'team', label: 'Equipo', type: 'select', required: true, options: TEAMS },
      { key: 'when', label: 'Cuándo', type: 'text', placeholder: 'Octubre 2026', help: 'Opcional' },
    ],
    title: (i) => `${str(i.place)}° · ${str(i.tournament)}`,
    subtitle: (i) => join(i.result, i.team, i.organizer),
    blank: () => ({ team: 'Masculino' }),
  },
  {
    key: 'players',
    label: 'Jugadores',
    singular: 'un jugador',
    description: 'Los jugadores de los dos equipos. El orden de la lista es el orden en que aparecen en el sitio.',
    fields: memberFields({ key: 'role', label: 'Rol', type: 'select', required: true, options: PLAYER_ROLES }, [subRole]),
    title: (i) => str(i.name),
    subtitle: (i) => join(i.team || 'Masculino', i.role, i.rank, i.age && `${str(i.age)} años`),
    image: (i) => str(i.photo) || undefined,
    blank: () => ({ team: 'Masculino' }),
  },
  {
    key: 'coaches',
    label: 'Cuerpo técnico',
    singular: 'un integrante',
    description: 'Los coaches de cada equipo. En el sitio se ven debajo de sus jugadores.',
    fields: memberFields({ key: 'role', label: 'Puesto', type: 'text', required: true, placeholder: 'Coach, Assistant coach…' }, [], { ...rank, help: 'Opcional. Si lo dejás vacío, en su ficha no aparece' }),
    title: (i) => str(i.name),
    subtitle: (i) => join(i.team || 'Masculino', i.role, i.rank, i.age && `${str(i.age)} años`),
    image: (i) => str(i.photo) || undefined,
    blank: () => ({ team: 'Masculino' }),
  },
  {
    key: 'staff',
    label: 'Staff',
    singular: 'una persona',
    description: 'Las personas que trabajan en la organización, en el orden en que se muestran.',
    fields: personFields,
    title: (i) => str(i.nick),
    subtitle: (i) => join(i.role, i.name),
    image: (i) => str(i.photo) || undefined,
    blank: () => ({}),
  },
  {
    key: 'creators',
    label: 'Creadores',
    singular: 'un creador',
    description: 'Los creadores de contenido de la organización.',
    fields: personFields,
    title: (i) => str(i.nick),
    subtitle: (i) => join(i.role, i.name),
    image: (i) => str(i.photo) || undefined,
    blank: () => ({ role: 'Creadora de contenido' }),
  },
  {
    key: 'sponsors',
    label: 'Sponsors',
    singular: 'un sponsor',
    description: 'Las marcas que nos acompañan. Se ven al principio de la página de inicio, debajo de los botones; si hay más de cuatro, pasan solas como un carrusel. Arrastralas para cambiar el orden.',
    fields: [
      { key: 'name', label: 'Nombre', type: 'text', required: true, placeholder: 'Arena Pro Gaming Club' },
      { key: 'logo', label: 'Logo', type: 'image', cutout: 'logo', help: 'Al subirlo se le quita el fondo y se recorta justo, así todos los logos se ven del mismo tamaño' },
      { key: 'url', label: 'Link a su página', type: 'url', placeholder: 'https://…', help: 'Opcional. Si lo completás, al tocar el logo se abre su página' },
    ],
    title: (i) => str(i.name),
    subtitle: (i) => str(i.url),
    image: (i) => str(i.logo) || undefined,
    blank: () => ({}),
  },
]
