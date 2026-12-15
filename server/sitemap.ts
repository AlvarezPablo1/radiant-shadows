import { articlePath, escape, ORIGIN, pages } from './seo.js'
import { publicNews } from './publicNews.js'

export async function sitemap() {
  try {
    const articles = await publicNews()
    const paths = [...pages.map((page) => page.path), ...articles.map((item) => articlePath(item.id))]
    const entries = paths.map((path) => `<url><loc>${escape(ORIGIN + path)}</loc></url>`).join('\n')
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`, {
      headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=300' },
    })
  } catch {
    return new Response('Sitemap temporalmente no disponible', { status: 503 })
  }
}
