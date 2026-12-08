/**
 * Adornos de Navidad: todo diciembre (gorrito en el logo, guirnaldas y nieve acumulada).
 * Para verlos o sacarlos en cualquier fecha: ?navidad=1 o ?navidad=0 en la dirección.
 */
const forced = new URLSearchParams(window.location.search).get('navidad')

export const IS_CHRISTMAS = forced != null ? forced !== '0' : new Date().getMonth() === 11
