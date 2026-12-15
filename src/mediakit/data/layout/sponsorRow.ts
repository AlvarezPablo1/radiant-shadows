import { fontFamily, fontWeight } from '../../lib/fonts'
import type { Layer, TextLayer } from '../../types'
import { I, measure, textHeight, type Ctx } from './core'

type Rect = { x: number; y: number; w: number; h: number }
/** cuánto molesta tapar algo: textos y logos (10) siempre más que fotos (cara 4, cuerpo 1) */
type Busy = Rect & { weight: number }

/** publicaciones donde los sponsors importan poco: van chicos en una esquina */
const SMALL = new Set(['stream', 'comunidad', 'cumple'])

/** lo que no hay que tapar: textos con contenido, logos, fotos y mascotas */
function obstacles(c: Ctx, layers: Layer[]): Busy[] {
  const out: Busy[] = []
  for (const l of layers) {
    if (!l.visible || l.opacity < 0.35) continue
    if (l.type === 'text') {
      const r = textRect(c, l)
      // las letras caladas (sólo contorno, p. ej. el "MVP" gigante de fondo) son adorno: molestan como el cuerpo de una foto
      if (r) out.push({ ...r, weight: l.fill === 'transparent' ? 1 : 10 })
    } else if (l.type === 'image' && l.bind && l.bind !== 'agent' && l.opacity >= 0.5) {
      const photo = !!l.row || l.bind.startsWith('person:') || l.bind === 'mascot'
      if (!photo) out.push({ x: l.x, y: l.y, w: l.width, h: l.height, weight: 10 })
      else {
        // las fotos se ajustan a la caja apoyadas abajo: un recorte de persona es más alto que ancho (≈ 3:4),
        // así que en cajas angostas la foto no llega arriba. La cara va en el tercio de arriba de lo que ocupa: tapa más que el cuerpo
        const ph = Math.min(l.height, l.width / 0.75)
        const top = l.y + l.height - ph
        out.push({ x: l.x, y: top, w: l.width, h: ph * 0.3, weight: 4 })
        out.push({ x: l.x, y: top + ph * 0.3, w: l.width, h: ph * 0.7, weight: 1 })
      }
    }
  }
  return out
}

/** caja que ocupa de verdad un texto (el ancho de su renglón más largo, según la alineación) */
function textRect(c: Ctx, t: TextLayer): Rect | null {
  const raw = (t.bind ? c.v[t.bind] : undefined) ?? t.text
  const text = (t.uppercase ? raw.toUpperCase() : raw).trim()
  if (!text) return null
  const h = textHeight(t, text)
  let w = t.width
  const m = measure
  if (m && !t.autoFit) {
    m.font = `${t.italic ? 'italic ' : ''}${t.weight ?? fontWeight(t.font)} ${t.fontSize}px ${fontFamily(t.font)}`
    w = Math.min(t.width, Math.max(...text.split('\n').map((line) => m.measureText(line).width + line.length * t.letterSpacing)))
  }
  const x = t.align === 'center' ? t.x + (t.width - w) / 2 : t.align === 'right' ? t.x + t.width - w : t.x
  return { x, y: t.y, w, h }
}

/** alturas intermedias para buscar un hueco libre por el centro (p. ej. entre los datos y las fotos) */
const gaps = (from: number, to: number, step: number) => Array.from({ length: Math.max(0, Math.floor((to - from) / step)) }, (_, i) => from + (i + 1) * step)

/** área en común de dos cajas */
const overlap = (a: Rect, b: Rect) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))

/**
 * Logos de los sponsors del panel, en fila (como en la referencia: arriba al centro, entre nuestro logo y "VALORANT").
 * Prueba lugares en orden y usa el primero que no tapa nada; si todos tapan algo, el que menos molesta. En Stream ON, Educativo y Cumpleaños
 * van chicos en una esquina. La plantilla "Sponsor" no los lleva (ya es sobre un sponsor).
 */
export function sponsorRow(c: Ctx, layers: Layer[]): Layer[] {
  const list = c.r.sponsors
  if (!list.length || c.d.type === 'sponsor') return []
  const { W, H, u } = c
  const small = SMALL.has(c.d.type)
  // pensado para íconos (casi cuadrados); un logo alargado entra igual, achicado al ancho
  const h = small ? u * 3.6 : u * 5.4
  const w = h * 1.5
  const gap = small ? u * 1.2 : u * 2
  const rowW = list.length * w + (list.length - 1) * gap
  const top = c.safeTop + u * 6
  const bottom = H - c.safeBottom - u * 4 - h
  const left = u * 6
  const right = W - u * 6 - rowW
  const center = (W - rowW) / 2
  // nuestro logo de arriba mide u*5: la fila queda centrada con él
  const topY = top + (u * 5 - h) / 2
  const spots: [number, number][] = small
    ? [[right, bottom], [left, bottom], [right, top + u * 6], [left, top + u * 7]]
    : [[center, topY], [center, top + u * 7], [center, bottom], ...gaps(top + u * 7, bottom, u * 3).map((y): [number, number] => [center, y]), [right, bottom], [left, bottom], [right, top + u * 6]]
  const busy = obstacles(c, layers)
  const pad = u * 1.2
  // cuánto tapa cada lugar: primero importan los textos y logos, después las fotos
  const cost = ([x, y]: [number, number], photos: boolean) =>
    busy.reduce((sum, b) => ((b.weight < 10) === photos ? sum + overlap({ x: x - pad, y: y - pad, w: rowW + pad * 2, h: h + pad * 2 }, b) * b.weight : sum), 0)
  const better = (a: [number, number], b: [number, number]) => {
    const [ta, tb] = [cost(a, false), cost(b, false)]
    return ta !== tb ? ta < tb : cost(a, true) < cost(b, true)
  }
  // el que no tapa textos; entre esos, el que menos tapa fotos; a igualdad, el que va antes en la lista
  const [x, y] = spots.reduce((best, spot) => (better(spot, best) ? spot : best))
  return list.map((_, i) => I(`Sponsor ${i + 1}`, `sponsor:${i}`, '', x + i * (w + gap), y, w, h, { opacity: small ? 0.85 : 0.95 }))
}
