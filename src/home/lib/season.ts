/**
 * Temporadas de la web, cada una con sus adornos:
 *  - Navidad: todo diciembre (gorrito, guirnalda, nieve, "Contactanos" envuelto como regalo y búsqueda de regalitos).
 *  - Año nuevo: del 1 al 7 de enero (fuegos artificiales, confeti, serpentinas, "El fuego sigue en <año>" y "Contactanos" dorado).
 *  - Halloween: del 24 al 31 de octubre (sombrero de bruja, arañas, murciélagos, niebla, telarañas, "Contactanos" calabaza y búsqueda de calabacitas).
 *  - Pascuas: Semana Santa, del Domingo de Ramos al de Pascua (orejas de conejo, huevitos, huevos de dragón y búsqueda de huevos).
 *  - Fechas patrias: 18 de mayo, 25 de mayo, 20 de junio, 9 de julio y 17 de agosto, del día anterior al siguiente (escarapela, banderines,
 *    saludo en el héroe, título celeste, "Contactanos" celeste y la bandera en el footer).
 *  - 2 de abril (Malvinas), del 1 al 3: distinto y respetuoso, sin festejo (escarapela con crespón negro, las islas detrás del título,
 *    saludo, título celeste, Contactanos azul noche con las islas y la bandera en el footer con las islas; sin banderines). Si cae en Semana Santa, va antes que Pascuas.
 * Para verlas o sacarlas en cualquier fecha: ?navidad=1, ?anionuevo=1, ?halloween=1 o ?pascuas=1 (con =0 se sacan);
 * las patrias con ?patria=2abril, 18mayo, 25mayo, 20junio, 9julio o 17agosto (?patria=1 muestra el 18 de mayo).
 */
const params = new URLSearchParams(window.location.search)
const forced = (key: string) => {
  const v = params.get(key)
  return v == null ? null : v !== '0'
}
const now = new Date()
// al probar una fecha patria (?patria=...), no se mezcla con la época del calendario
const testingPatria = (params.get('patria') ?? '0') !== '0'
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
/** si hoy está a un día o menos de una fecha (mes desde 0, como en Date) */
const near = (month: number, day: number) => Math.abs(today.getTime() - new Date(now.getFullYear(), month, day).getTime()) <= 86400000 * 1.5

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

export const IS_EASTER = forced('pascuas') ?? (today >= palmSunday && today <= easter && !testingPatria && !near(3, 2))
export const IS_HALLOWEEN = forced('halloween') ?? (now.getMonth() === 9 && now.getDate() >= 24 && !IS_EASTER && !testingPatria)

// al probar una época en otra fecha, no se mezcla con la que corresponde por calendario
export const IS_NEW_YEAR = forced('anionuevo') ?? (now.getMonth() === 0 && now.getDate() <= 7 && !IS_HALLOWEEN && !IS_EASTER && !testingPatria)
export const IS_CHRISTMAS = forced('navidad') ?? (now.getMonth() === 11 && !IS_NEW_YEAR && !IS_HALLOWEEN && !IS_EASTER && !testingPatria)

/** las fechas patrias que se festejan en la web (mes desde 0, como en Date) */
// mood: 'fiesta' (todo) o 'malvinas' (respetuosa, con su propio diseño)
const PATRIAS = [
  { key: '18mayo', month: 4, day: 18, date: '18 de Mayo', title: 'Día de la Escarapela', mood: 'fiesta' },
  { key: '25mayo', month: 4, day: 25, date: '25 de Mayo', title: 'Revolución de Mayo', mood: 'fiesta' },
  { key: '20junio', month: 5, day: 20, date: '20 de Junio', title: 'Día de la Bandera', mood: 'fiesta' },
  { key: '9julio', month: 6, day: 9, date: '9 de Julio', title: 'Día de la Independencia', mood: 'fiesta' },
  { key: '17agosto', month: 7, day: 17, date: '17 de Agosto', title: 'Homenaje al General San Martín', mood: 'fiesta' },
  { key: '2abril', month: 3, day: 2, date: '2 de Abril', title: 'Día del Veterano y de los Caídos en la Guerra de Malvinas', mood: 'malvinas' },
] as const
export type Patria = (typeof PATRIAS)[number]

/** la fecha patria de estos días (del día anterior al siguiente), o null */
function currentPatria(): Patria | null {
  const v = params.get('patria')
  if (v === '0') return null
  if (v != null) return PATRIAS.find((p) => p.key === v) ?? PATRIAS[0]
  if (IS_CHRISTMAS || IS_NEW_YEAR || IS_HALLOWEEN || IS_EASTER) return null
  return PATRIAS.find((p) => near(p.month, p.day)) ?? null
}
export const PATRIA = currentPatria()
/** el 2 de abril tiene su propio diseño, sin festejo */
export const IS_MALVINAS = PATRIA?.mood === 'malvinas'

/** el año que se festeja (si se prueba en diciembre, el que viene) */
export const NEW_YEAR = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear()
