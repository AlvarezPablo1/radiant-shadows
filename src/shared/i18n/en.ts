import { PARTS } from './en/parts'
import { SITE } from './en/site'

/**
 * Diccionario de la web en inglés: la clave es el texto en español, tal cual aparece en el código.
 * Lo que se carga desde el panel (noticias, jugadores, etc.) no va acá: se traduce solo al guardarlo (ver server/translate.ts).
 */
export const EN: Record<string, string> = { ...SITE, ...PARTS }
