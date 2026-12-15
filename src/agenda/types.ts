import type { FieldDef } from '../admin/schemas'
import type { CalendarItem } from '../shared/calendar/types'

import { AGENDA_TYPES } from './categories'
export { AGENDA_TYPES }

/** Un evento de la agenda de contenido (es sólo del staff: no se comparte con la web) */
export type AgendaEvent = CalendarItem & { id: string }

/** Campos del formulario (los mismos componentes que usa el admin) */
export const AGENDA_FIELDS: FieldDef[] = [
  { key: 'title', label: 'Título', type: 'text', required: true, placeholder: 'Post de Matchday vs …' },
  { key: 'type', label: 'Tipo', type: 'select', required: true, options: Object.entries(AGENDA_TYPES).map(([value, t]) => ({ value, label: t.label })) },
  { key: 'date', label: 'Día', type: 'date', required: true },
  { key: 'time', label: 'Hora', type: 'time', help: 'Opcional' },
  { key: 'team', label: 'Equipo', type: 'select', options: [{ value: 'Masculino', label: 'Masculino' }, { value: 'Game Changers', label: 'Game Changers' }], help: 'Opcional' },
  { key: 'description', label: 'Notas', type: 'textarea', placeholder: 'Qué hay que preparar, quién lo hace…', help: 'Opcional' },
  { key: 'link', label: 'Link (opcional)', type: 'url', placeholder: 'Drive, Canva, borrador…' },
]
