import { EN } from './en'
import { getLang, type Lang } from './lang'

/** El texto en el idioma pedido: los textos se escriben en español y el diccionario tiene su versión en inglés */
export const translate = (lang: Lang, es: string) => (lang === 'en' ? (EN[es] ?? es) : es)

/**
 * `tr('Quiénes somos')` → "About us" si la web está en inglés; si el texto no está en el diccionario, queda en español.
 * Al cambiar de idioma se vuelve a dibujar toda la web (HomeApp escucha el idioma), así que se puede usar en cualquier componente.
 */
export const tr = (es: string) => translate(getLang(), es)

/** Para textos armados con datos: `pick('Hace 3 días', 'Three days ago')` */
export const pick = (es: string, en: string) => (getLang() === 'en' ? en : es)

/** "Inmortal 3" → "Immortal 3": se traduce el nombre del rango y queda el número */
export const trRank = (rank: string) => rank.replace(/^\S+/, (w) => tr(w))

/** Para fechas con Intl: "es-AR" o "en-US" */
export const locale = () => (getLang() === 'en' ? 'en-US' : 'es-AR')
