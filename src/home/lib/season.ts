/**
 * Temporadas de la web, cada una con sus adornos:
 *  - Navidad: todo diciembre (gorrito, guirnalda, nieve, "Contactanos" envuelto como regalo y búsqueda de regalitos).
 *  - Año nuevo: del 1 al 7 de enero (fuegos artificiales, confeti, serpentinas, "El fuego sigue en <año>" y "Contactanos" dorado).
 *  - Halloween: del 24 al 31 de octubre (sombrero de bruja, arañas, murciélagos, niebla, telarañas, "Contactanos" calabaza y búsqueda de calabacitas).
 *  - Pascuas: Semana Santa, del Domingo de Ramos al de Pascua (orejas de conejo, huevitos, huevos de dragón y búsqueda de huevos).
 * Para verlas o sacarlas en cualquier fecha: ?navidad=1, ?anionuevo=1, ?halloween=1 o ?pascuas=1 (con =0 se sacan).
 */
const params = new URLSearchParams(window.location.search)
const forced = (key: string) => {
  const v = params.get(key)
  return v == null ? null : v !== '0'
}
const now = new Date()
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

/** el Domingo de Pascua de un año (cálculo gregoriano de siempre) */
function easterSunday(y: number) {
  const a = y % 19
  const b = Math.floor(y / 100)
  const c = y % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1)
}
const easter = easterSunday(now.getFullYear())
const palmSunday = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() - 7)

export const IS_EASTER = forced('pascuas') ?? (today >= palmSunday && today <= easter)
export const IS_HALLOWEEN = forced('halloween') ?? (now.getMonth() === 9 && now.getDate() >= 24 && !IS_EASTER)

// al probar una época en otra fecha, no se mezcla con la que corresponde por calendario
export const IS_NEW_YEAR = forced('anionuevo') ?? (now.getMonth() === 0 && now.getDate() <= 7 && !IS_HALLOWEEN && !IS_EASTER)
export const IS_CHRISTMAS = forced('navidad') ?? (now.getMonth() === 11 && !IS_NEW_YEAR && !IS_HALLOWEEN && !IS_EASTER)

/** el año que se festeja (si se prueba en diciembre, el que viene) */
export const NEW_YEAR = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear()
