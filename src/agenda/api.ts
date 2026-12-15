import type { AgendaEvent } from './types'
import { saveList } from '../shared/content/save'

export interface Agenda {
  items: AgendaEvent[]
  version: string
}

export async function loadAgenda(): Promise<Agenda | null> {
  const r = await fetch('/api/admin/agenda', { cache: 'no-store' })
  if (r.status === 401) return null
  if (!r.ok) throw new Error('No se pudo cargar la agenda')
  const version = r.headers.get('X-Content-Version')
  if (!version) throw new Error('No se pudo verificar la versión de la agenda')
  return { items: await r.json(), version }
}

export const saveAgenda = (items: AgendaEvent[], version: string) => saveList('/api/admin/agenda', items, version)
