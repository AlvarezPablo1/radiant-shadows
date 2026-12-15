import { NEWS, type NewsItem } from '../src/shared/content/news.js'
import { readCollection } from './content.js'

export async function publicNews() {
  const items = (await readCollection('news') ?? NEWS) as NewsItem[]
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format()
  return items.filter((item) => !item.until || item.until >= today)
}
