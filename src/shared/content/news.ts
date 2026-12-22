export type NewsCategory = 'competencia' | 'logro' | 'tryouts' | 'jugadores' | 'despedida' | 'incorporacion' | 'comunidad'

export interface NewsItem {
  id: string
  category: NewsCategory
  title: string
  /** bajada corta debajo del título */
  summary: string
  /** fecha para mostrar, p. ej. "Noviembre 2026" (opcional) */
  date?: string
  /** fecha de cierre (AAAA-MM-DD, opcional): pasado ese día la noticia deja de mostrarse en el sitio */
  until?: string
  /** imagen de la tarjeta común (ideal 2:1): un recorte sin fondo (placa con el nombre) o una imagen con fondo; si falta, la apaisada o la de por defecto */
  image?: string
  /** imagen apaisada para cuando es la noticia principal (ideal 3:1); si falta, se usa `image` */
  imageWide?: string
  /** noticia principal: se muestra grande, arriba de todo (hay una sola) */
  featured?: boolean
  /** nombre grande en la placa cuando la imagen es de una persona (si falta, se toma del jugador de la foto) */
  person?: string
  /** mostrar como imagen la foto grupal del roster masculino actual (en lugar de `image`) */
  showRoster?: boolean
  /** botón: texto y destino (una sección como "/logros", un link externo, o "contacto" para abrir el formulario) */
  action?: { label?: string; href: string }
}

export const NEWS_CATEGORIES: Record<NewsCategory, { label: string; color: string }> = {
  competencia: { label: 'Competencia', color: '#ad79ff' },
  logro: { label: 'Logro', color: '#ffd27a' },
  tryouts: { label: 'Tryouts', color: '#ff6fb5' },
  jugadores: { label: 'Jugadores', color: '#3dd6c6' },
  despedida: { label: 'Despedida', color: '#c79bff' },
  incorporacion: { label: 'Incorporación', color: '#7ee2a8' },
  comunidad: { label: 'Comunidad', color: '#4fa3ff' },
}
