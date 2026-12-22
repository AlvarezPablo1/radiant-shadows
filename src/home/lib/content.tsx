import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Content } from '../../shared/content/content'
import { COLLECTION_KEYS } from '../../shared/content/collections'
import { lastSeenContent, loadContent, loadTranslations } from '../../shared/content/load'
import { translateItems } from '../../shared/content/translatable'
import { todayKey } from '../../shared/calendar/dates'
import { useLang } from '../../shared/i18n/lang'
import { EN } from '../../shared/i18n/en'
import { ContentContext } from './useContent'

/** las noticias con fecha de cierre ya pasada dejan de mostrarse en todo el sitio */
const withoutClosedNews = (c: Content): Content => ({ ...c, news: c.news.filter((n) => !n.until || n.until >= todayKey()) })

/** El contenido en inglés: lo traducido al guardar desde el panel y, si falta, el diccionario de la web (roles, etc.) */
function inEnglish(c: Content, map: Record<string, string>): Content {
  const tr = (es: string) => map[es] ?? EN[es] ?? es
  return Object.fromEntries(COLLECTION_KEYS.map((k) => [k, translateItems<unknown>(k, c[k], tr)])) as unknown as Content
}

/**
 * Contenido del sitio: arranca con lo último que se vio en este navegador y lo reemplaza por lo guardado desde /admin.
 * En la primera visita no hay nada guardado: la web espera a tener el contenido antes de mostrarse, así no se ven datos que no son.
 * En inglés, las traducciones se piden la primera vez que se elige ese idioma.
 */
export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content | null>(() => {
    const last = lastSeenContent()
    return last && withoutClosedNews(last)
  })
  const [translations, setTranslations] = useState<Record<string, string> | null>(null)
  const lang = useLang()

  useEffect(() => {
    let cancelled = false
    loadContent().then((c) => !cancelled && setContent(withoutClosedNews(c)))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (lang === 'en' && !translations) loadTranslations().then(setTranslations)
  }, [lang, translations])

  const value = useMemo(() => (content && lang === 'en' ? inEnglish(content, translations ?? {}) : content), [content, lang, translations])
  if (!value) return <p role="status" aria-label="Cargando" className="grid min-h-svh place-items-center text-muted">…</p>
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}
