import { useSyncExternalStore } from 'react'

/**
 * Búsqueda de la época (huevitos, regalitos o calabacitas): cuántos encontró quien visita la página.
 * Vive sólo en memoria: si se recarga la página, empieza de cero.
 */
export const HUNT_TOTAL = 5

let found: ReadonlySet<string> = new Set()
const listeners = new Set<() => void>()

export function findTreat(id: string) {
  if (found.has(id)) return
  found = new Set(found).add(id)
  listeners.forEach((l) => l())
}

/** los encontrados hasta ahora (se actualiza al encontrar uno) */
export function useFound() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => found,
  )
}
