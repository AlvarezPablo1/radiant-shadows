import type { Person, PostDoc, Roster } from '../../types'
import { allPeople } from '../roster'
import { postType } from './registry'

/** bienvenida y despedida pueden ser de una persona o del roster completo */
const CAN_BE_FULL = new Set(['bienvenida', 'despedida'])
export const isFullRoster = (d: PostDoc) => CAN_BE_FULL.has(d.type) && d.fields.who === 'all'

/** quiénes aparecen: una persona, varias o nadie (según el tipo; bienvenida y despedida, según lo elegido) */
export function peopleMode(d: PostDoc): 'one' | 'many' | 'none' {
  return isFullRoster(d) ? 'many' : postType(d.type).people
}

/**
 * Los que aparecen si no se eligió a nadie a mano: los titulares; en el roster completo,
 * hasta 6 jugadores (el capitán al medio) con el coach a la izquierda y el assistant a la derecha.
 */
export function defaultPeople(d: PostDoc, r: Roster): Person[] {
  if (!isFullRoster(d)) return captainInCenter(r.players.filter((x) => x.active))
  const staff = (role: string) => r.staff.find((s) => s.role === role)
  return [staff('COACH'), ...captainInCenter(r.players.slice(0, 6)), staff('ASSISTANT')].filter(Boolean) as Person[]
}

export function selectedPeople(d: PostDoc, r: Roster): Person[] {
  const all = allPeople(r)
  if (peopleMode(d) === 'one') {
    const p = all.find((x) => x.id === d.people[0]) ?? r.players[0]
    return p ? [p] : []
  }
  // los elegidos a mano (si alguno ya no está en el roster, se ignora; si no queda ninguno, van los titulares)
  const chosen = d.people.map((id) => all.find((x) => x.id === id)).filter(Boolean) as Person[]
  return chosen.length ? captainInCenter(chosen) : defaultPeople(d, r)
}

/** el capitán va siempre en el lugar del centro de la fila (con un número par, el de la derecha del medio) */
function captainInCenter(list: Person[]): Person[] {
  const i = list.findIndex((p) => p.captain)
  if (i < 0) return list
  const rest = list.filter((_, j) => j !== i)
  const c = Math.floor(list.length / 2)
  return [...rest.slice(0, c), list[i], ...rest.slice(c)]
}
