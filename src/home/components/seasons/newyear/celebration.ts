import { IS_NEW_YEAR } from '../../../lib/season'

// al llegar desde otra sección de la web la página viene "tapada" (clase arriving): ahí no se repite el festejo
const enteredFromOutside = !document.documentElement.classList.contains('arriving')

/** el festejo de entrada (confeti y el saludo con fuego artificial): la primera semana del año, al entrar desde afuera de la web */
export const CELEBRATE_ON_ENTRY = IS_NEW_YEAR && enteredFromOutside && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
