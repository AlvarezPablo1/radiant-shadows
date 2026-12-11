import { useSyncExternalStore } from 'react'

export type Lang = 'es' | 'en'

const KEY = 'rs-lang'
const listeners = new Set<() => void>()

let lang: Lang = 'es'

/**
 * Sólo la web pública: arranca en español y, si alguien eligió inglés, se recuerda para la próxima.
 * El panel, la agenda y el mediakit no lo llaman, así que siempre quedan en español.
 */
export function initLang() {
  try {
    lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'es'
  } catch {
    lang = 'es'
  }
  document.documentElement.lang = lang
}

export const getLang = () => lang

export function setLang(next: Lang) {
  if (next === lang) return
  lang = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // sin almacenamiento (modo privado): vale sólo para esta visita
  }
  document.documentElement.lang = next
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** Idioma actual; el componente se vuelve a dibujar cuando cambia */
export const useLang = () => useSyncExternalStore(subscribe, getLang)
