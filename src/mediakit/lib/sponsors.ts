import { useSyncExternalStore } from 'react'

/**
 * Sponsors del mediakit: los logos que van en la fila de sponsors de las placas (versión ícono, distinta del logo de la web).
 * Vienen tres de fábrica; desde Marca se agregan, renombran, ordenan y quitan. Se guardan en este navegador,
 * como las fuentes (los logos subidos quedan en IndexedDB como "idb:...").
 */
export interface KitSponsor {
  id: string
  name: string
  /** URL pública (/brand/...) o "idb:<clave>" si se subió desde el mediakit */
  logo: string
}

const KEY = 'rs-mediakit-sponsors-v1'

export const DEFAULT_SPONSORS: KitSponsor[] = [
  { id: 'genura', name: 'Genura', logo: '/brand/sponsors/mediakit/genura.png' },
  { id: 'arena-pro', name: 'Arena Pro Gaming Club', logo: '/brand/sponsors/mediakit/arena-pro.png' },
  { id: 'exitlag', name: 'ExitLag', logo: '/brand/sponsors/mediakit/exitlag.png' },
]

function load(): KitSponsor[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!Array.isArray(data)) return DEFAULT_SPONSORS
    return data.filter((s): s is KitSponsor => typeof s?.id === 'string' && typeof s?.name === 'string' && typeof s?.logo === 'string')
  } catch {
    return DEFAULT_SPONSORS
  }
}

let list: KitSponsor[] = typeof localStorage === 'undefined' ? DEFAULT_SPONSORS : load()
const listeners = new Set<() => void>()

function save(next: KitSponsor[]) {
  list = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* sin almacenamiento: dura hasta recargar */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** la lista actual (se actualiza al cambiarla desde Marca) */
export const useKitSponsors = () => useSyncExternalStore(subscribe, () => list)

export const addSponsor = (name: string, logo: string) => save([...list, { id: Math.random().toString(36).slice(2, 10), name, logo }])
export const removeSponsor = (id: string) => save(list.filter((s) => s.id !== id))
export const renameSponsor = (id: string, name: string) => save(list.map((s) => (s.id === id ? { ...s, name } : s)))
export const replaceSponsorLogo = (id: string, logo: string) => save(list.map((s) => (s.id === id ? { ...s, logo } : s)))
/** corre un sponsor un lugar (-1 antes, +1 después): el orden es el de la fila en las placas */
export function moveSponsor(id: string, by: -1 | 1) {
  const i = list.findIndex((s) => s.id === id)
  const j = i + by
  if (i < 0 || j < 0 || j >= list.length) return
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  save(next)
}
/** vuelve a los tres de fábrica */
export const resetSponsors = () => save(DEFAULT_SPONSORS)
