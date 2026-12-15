import { useEffect } from 'react'
import { NEWS_CATEGORIES, type NewsItem } from '../../../shared/content/news'
import { pick } from '../../../shared/i18n/tr'
import { NewsVisual } from './NewsVisual'
import { NewsAction } from './NewsAction'
import { useContent } from '../../lib/useContent'
import type { Page } from '../../types'
import { PageHeader } from '../ui/PageHeader'
import { NewsCard } from './NewsCard'

const articleKey = location.pathname.split('/')[2]
const initial: NewsItem | null = JSON.parse(document.getElementById('rs-news')?.textContent ?? 'null')

/**
 * "Noticias": la principal (la marcada en el admin, o si no hay ninguna la primera) ocupa dos columnas,
 * imagen arriba y textos abajo, en una fila de alto; el resto va en grilla de 3, en el orden del admin.
 */
export function NewsPage({ page, ready, onContact }: { page: Page; ready: boolean; onContact: () => void }) {
  const all = useContent().news
  const article = all.find((item) => encodeURIComponent(item.id) === articleKey) ?? initial
  useEffect(() => {
    if (articleKey && article) document.title = article.title + ' · Radiant Shadows'
  }, [article])
  if (articleKey) return (
    <main className="relative z-2 mx-auto min-h-svh max-w-4xl px-5 pt-[calc(var(--header-h)+32px)] pb-24">
      <a href="/noticias" className="text-lilac hover:underline">← {pick('Todas las noticias', 'All news')}</a>
      {article ? (
        <article className="mt-8 overflow-hidden rounded-2xl border border-violet-hi/25 bg-night/70">
          <NewsVisual item={{ ...article, image: article.imageWide || article.image }} color={NEWS_CATEGORIES[article.category].color} className="aspect-[3/1] w-full" />
          <div className="grid gap-5 p-6 md:p-10">
            {article.date && <p className="text-lilac">{article.date}</p>}
            <h1 className="font-brand-title text-[clamp(24px,4vw,40px)] wrap-anywhere uppercase">{article.title}</h1>
            <p className="text-lg leading-relaxed whitespace-pre-line text-body">{article.summary}</p>
            {article.action?.href && <NewsAction action={article.action} onContact={onContact} />}
          </div>
        </article>
      ) : <p role="status" className="mt-8">{pick('Noticia no disponible', 'News unavailable')}</p>}
    </main>
  )
  const main = all.find((n) => n.featured) ?? all[0]
  const news = main ? [main, ...all.filter((n) => n !== main)] : all
  return (
    <main className="relative z-2 mx-auto min-h-svh w-full max-w-page pt-[calc(var(--header-h)+32px)] pb-24 max-md:pt-[calc(var(--header-h)+16px)] max-md:pb-16">
      <PageHeader page={page} ready={ready} />
      <ul className="mt-14 grid grid-flow-dense grid-cols-3 gap-6 px-16 max-lg:grid-cols-2 max-lg:px-10 max-md:mt-10 max-md:grid-cols-1 max-md:px-4">
        {news.map((n, i) => (
          <li key={n.id} className={i === 0 ? 'col-span-2 max-md:col-span-1' : undefined}>
            <NewsCard item={n} variant={i === 0 ? 'hero' : 'card'} stretch={i === 1} onContact={onContact} />
          </li>
        ))}
      </ul>
    </main>
  )
}
