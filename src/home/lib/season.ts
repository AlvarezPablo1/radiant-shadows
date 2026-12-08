/**
 * Temporadas de la web, cada una con sus adornos:
 *  - Navidad: todo diciembre (gorrito, guirnalda, nieve y "Contactanos" envuelto como regalo).
 *  - Año nuevo: del 1 al 7 de enero (fuegos artificiales, confeti, serpentinas, "El fuego sigue en <año>" y "Contactanos" dorado).
 * Para verlas o sacarlas en cualquier fecha: ?navidad=1 / ?navidad=0 y ?anionuevo=1 / ?anionuevo=0 en la dirección.
 */
const params = new URLSearchParams(window.location.search)
const forced = (key: string) => {
  const v = params.get(key)
  return v == null ? null : v !== '0'
}
const now = new Date()

export const IS_NEW_YEAR = forced('anionuevo') ?? (now.getMonth() === 0 && now.getDate() <= 7)

// al probar el año nuevo en diciembre, no se mezcla con lo de Navidad
export const IS_CHRISTMAS = forced('navidad') ?? (now.getMonth() === 11 && !IS_NEW_YEAR)

/** el año que se festeja (si se prueba en diciembre, el que viene) */
export const NEW_YEAR = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear()
