import { sitemap } from '../server/sitemap.js'
import { readFile } from 'node:fs/promises'
import { metadata, escape } from '../server/seo.js'
import { publicNews } from '../server/publicNews.js'

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  if (params.get('format') === 'sitemap') return sitemap()
  const id = params.get('id')
  const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
  try {
    const article = (await publicNews()).find((item) => item.id === id)
    if (!article) return new Response(await readFile('dist/404.html', 'utf8'), { status: 404, headers })
    const template = await readFile('dist/article.html', 'utf8')
    const payload = JSON.stringify(article).replaceAll('<', '\\u003c')
    const preview = `<article><h1>${escape(article.title)}</h1><p>${escape(article.summary)}</p></article>`
    const html = metadata(template, undefined, article).replace('<div id="app"></div>', () => `<script id="rs-news" type="application/json">${payload}</script><div id="app">${preview}</div>`)
    return new Response(html, { headers: { ...headers, 'Cache-Control': 'public, s-maxage=30' } })
  } catch {
    return new Response('La noticia no está disponible por el momento.', { status: 503, headers })
  }
}
