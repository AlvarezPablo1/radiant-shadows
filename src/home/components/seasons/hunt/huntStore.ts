import { useSyncExternalStore } from 'react'
import { HUNT } from './season'

/**
 * Búsqueda de la época (huevitos, regalitos o calabacitas): cuántos hay escondidos en la página y cuántos encontró quien la visita.
 * Cada escondido se anota al aparecer: si una sección no se muestra (p. ej. sin contenido cargado), el total se ajusta solo.
 * Lo encontrado queda guardado en el navegador (por época y por año): al volver sigue desde donde estaba,
 * y al juntar todos el juego no aparece más esa época.
 */
const storeKey = HUNT ? `rs-juego-${HUNT.key}-${new Date().getFullYear()}` : ''

function load(): { found: string[]; done: boolean } {
  try {
    const data = JSON.parse(localStorage.getItem(storeKey) ?? 'null')
    return { found: Array.isArray(data?.found) ? data.found.filter((x: unknown) => typeof x === 'string') : [], done: data?.done === true }
  } catch {
    return { found: [], done: false }
  }
}

const saved = HUNT ? load() : { found: [], done: false }
let found: ReadonlySet<string> = new Set(saved.found)
let done = saved.done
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
  done = done || [...hidden].every((h) => found.has(h))
  try {
    localStorage.setItem(storeKey, JSON.stringify({ found: [...found], done }))
  } catch {
    /* sin almacenamiento, el progreso dura hasta recargar */
  }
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

/** true si ya juntó todos en esta época: no se esconde nada más, queda sólo el botón para ver el cupón */
export const useHuntDone = () => useSyncExternalStore(subscribe, () => done)

/** cuántos hay escondidos en la página */
export const useTotal = () => useSyncExternalStore(subscribe, () => hidden.size)
