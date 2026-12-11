import { useSyncExternalStore } from 'react'

/**
 * Búsqueda de la época (huevitos, regalitos o calabacitas): cuántos hay escondidos en la página y cuántos encontró quien la visita.
 * Cada escondido se anota al aparecer: si una sección no se muestra (p. ej. sin contenido cargado), el total se ajusta solo.
 * Vive sólo en memoria: si se recarga la página, empieza de cero.
 */
let found: ReadonlySet<string> = new Set()
let hidden: ReadonlySet<string> = new Set()
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function findTreat(id: string) {
  if (found.has(id)) return
  found = new Set(found).add(id)
  notify()
}

/** anota un escondido en la página (devuelve cómo sacarlo) */
export function registerTreat(id: string) {
  hidden = new Set(hidden).add(id)
  notify()
  return () => {
    const next = new Set(hidden)
    next.delete(id)
    hidden = next
    notify()
  }
}

/** los encontrados hasta ahora (se actualiza al encontrar uno) */
export const useFound = () => useSyncExternalStore(subscribe, () => found)

/** cuántos hay escondidos en la página */
export const useTotal = () => useSyncExternalStore(subscribe, () => hidden.size)
