import { HOME, SECTIONS } from '../src/home/data/pages.js'
import type { NewsItem } from '../src/shared/content/news.js'

export const ORIGIN = 'https://radiantshadows.com.ar'
export const pages = [HOME, ...SECTIONS.flatMap((section) => section.children ?? [section])]
export const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
export const articlePath = (id: string) => '/noticias/' + encodeURIComponent(id)

export function metadata(template: string, page = HOME, article?: NewsItem) {
  const path = article ? articlePath(article.id) : page.path
  const url = ORIGIN + path
  const title = article ? article.title + ' · Radiant Shadows' : page === HOME ? 'Radiant Shadows · Esports de Valorant' : page.label + ' · Radiant Shadows'
  const text = article?.summary ?? (path === '/contacto' ? 'Contactá al equipo de Radiant Shadows para consultas de prensa, alianzas y tryouts.' : page.text)
  const image = new URL(article?.imageWide || article?.image || '/brand/news/default.webp', ORIGIN).href
  const org = { '@type': 'SportsOrganization', name: 'Radiant Shadows', url: ORIGIN, sport: 'VALORANT', logo: ORIGIN + '/brand/logos/rs-positive.png' }
  const context = 'https://schema.org'
  const data = article
    ? { '@context': context, '@type': 'NewsArticle', headline: article.title, image, description: text, url,
        inLanguage: 'es-AR', mainEntityOfPage: url, author: org, publisher: org }
    : page === HOME ? { '@context': context, ...org }
    : { '@context': context, '@type': path === '/contacto' ? 'ContactPage' : path === '/quienes-somos' ? 'AboutPage' : 'WebPage',
        name: title, description: text, url, inLanguage: 'es-AR', publisher: org }
  const tags = [
    `<title>${escape(title)}</title>`,
    `<link rel="canonical" href="${escape(url)}">`,
    `<meta name="description" content="${escape(text)}">`,
    ...Object.entries({ type: article ? 'article' : 'website', locale: 'es_AR', site_name: org.name, url, title, description: text, image })
      .map(([key, value]) => `<meta property="og:${key}" content="${escape(value)}">`),
    ...Object.entries({ card: 'summary_large_image', site: '@radiantshadows_', title, description: text, image })
      .map(([key, value]) => `<meta name="twitter:${key}" content="${escape(value)}">`),
    `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`,
  ]
  return template.replace(/<meta name="description"[^>]*>/, '').replace(/<title>.*?<\/title>/, () => tags.join('\n    '))
}
