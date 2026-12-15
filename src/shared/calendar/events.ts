import { MATCH_TYPES, type CalendarEvent } from '../content/events'
import { todayKey } from './dates'

export const sortByDate = <T extends { date: string; time?: string }>(events: T[]) =>
  [...events].sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''))

/** Inicio en hora argentina. Los eventos sin hora se muestran durante todo el día. */
export const eventStart = (e: CalendarEvent) => new Date(`${e.date}T${e.time || '00:00'}:00-03:00`)

export function upcomingEvents(events: CalendarEvent[], limit: number, now = Date.now()) {
  const today = todayKey(now)
  return events
    .filter((e) => !e.status && (e.time ? eventStart(e).getTime() > now : e.date >= today))
    // Los horarios confirmados tienen prioridad sobre eventos sin hora del mismo día.
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '24:00').localeCompare(b.time || '24:00'))
    .slice(0, limit)
}

export function upcomingMatches(events: CalendarEvent[], limit: number, now = Date.now()) {
  const matches = events.filter((e) => MATCH_TYPES.includes(e.type))
  return upcomingEvents(matches, limit, now)
}

export function featuredMatch(events: CalendarEvent[], now = Date.now()) {
  const today = todayKey(now)
  return events.find((e) => e.status === 'live' && e.date === today && MATCH_TYPES.includes(e.type))
    ?? upcomingMatches(events, 1, now)[0]
}
