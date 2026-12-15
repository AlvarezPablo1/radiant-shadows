import { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_CONTENT, type Content } from '../shared/content/content'
import { loadContent } from '../shared/content/load'
import { rostersFrom, type LocalTweaks } from './data/roster'
import { useKitSponsors } from './lib/sponsors'

const LS_TWEAKS = 'rs-roster-tweaks-v1'

export function readTweaks(): LocalTweaks {
  try {
    return JSON.parse(localStorage.getItem(LS_TWEAKS) ?? '{}') as LocalTweaks
  } catch {
    return {}
  }
}

/** Jugadores y staff desde /admin + los ajustes locales (titulares, fotos cambiadas para una placa) */
export function useRosters(initial: LocalTweaks) {
  const [content, setContent] = useState<Content>(DEFAULT_CONTENT)
  const [ready, setReady] = useState(false)
  const [tweaks, setTweaks] = useState<LocalTweaks>(initial)
  useEffect(() => {
    let cancelled = false
    loadContent().then((c) => {
      if (cancelled) return
      setContent(c)
      setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])
  const sponsors = useKitSponsors()
  const rosters = useMemo(() => rostersFrom(content, tweaks, sponsors), [content, tweaks, sponsors])
  /** cambia (o, con `undefined`, vuelve al de /admin) un dato local de una persona */
  const tweakPerson = useCallback(
    (id: string, patch: LocalTweaks[string]) =>
      setTweaks((t) => {
        const next = { ...t[id], ...patch }
        for (const k of Object.keys(next) as (keyof typeof next)[]) if (next[k] === undefined) delete next[k]
        return { ...t, [id]: next }
      }),
    [],
  )
  /** `ready`: ya llegó lo de /admin (antes se usa el contenido del código) */
  /** marca (o desmarca) al capitán de un equipo: hay uno solo por equipo */
  const setCaptain = useCallback(
    (team: string, id: string, on: boolean) =>
      setTweaks((t) => {
        const next: LocalTweaks = {}
        for (const [k, v] of Object.entries(t)) next[k] = k.startsWith(team + '-') ? { ...v, captain: undefined } : v
        next[id] = { ...next[id], captain: on || undefined }
        return next
      }),
    [],
  )
  return { rosters, ready, tweaks, tweakPerson, setCaptain }
}
