import { C } from '../../brand'
import type { Layer, TextLayer } from '../../types'
import { I, S, T, stack, type Ctx } from './core'
import { footer } from './parts'

type Kind = 'alliance' | 'spotlight' | 'band'

/**
 * SPONSOR, tres diseños para comparar:
 *  - Alianza: nuestro isotipo × el logo del sponsor, uno al lado del otro, con el titular arriba.
 *  - Destacado: el logo del sponsor grande dentro de una tarjeta con esquinas, los textos abajo (en X, al costado).
 *  - Franja: una franja violeta a lo ancho con los dos logos; el titular arriba y los datos abajo.
 */
export function sponsor(c: Ctx, kind: Kind): Layer[] {
  return kind === 'alliance' ? alliance(c) : kind === 'spotlight' ? spotlight(c) : band(c)
}

/** frase y titular (si withHead), nombre del sponsor, texto, código y @ (los que estén cargados) */
function texts(c: Ctx, x: number, w: number, align: 'left' | 'center', scale = 1, withHead = true): (TextLayer | number | null)[] {
  const { u, v } = c
  const s = (n: number) => n * u * scale
  return [
    withHead ? T('Frase', 'kicker', '', x, 0, w, 'manuscrita', s(6), { align, fill: C.ember, lineHeight: 1.45, autoFit: true }) : null,
    withHead ? T('Titular', 'title', '', x, 0, w, 'condensada', s(15), { align, autoFit: true, glow: 0.35, lineHeight: 1 }) : null,
    withHead ? s(1.2) : null,
    T('Sponsor', 'sub', '', x, 0, w, 'condensada', s(5), { align, fill: C.lilac, letterSpacing: s(0.4), lineHeight: 1.2, autoFit: true }),
    v.body ? s(1.4) : null,
    v.body ? T('Texto', 'body', '', x, 0, w, 'fuerza', s(3.3), { align, weight: '500', lineHeight: 1.4 }) : null,
    v.info ? s(2) : null,
    v.info ? T('Código', 'info', '', x, 0, w, 'condensada', s(4.4), { align, fill: C.ember, letterSpacing: s(0.3), lineHeight: 1.2 }) : null,
    v.foot ? s(0.8) : null,
    v.foot ? T('Contacto', 'foot', '', x, 0, w, 'condensada', s(3.6), { align, fill: C.violetLight, letterSpacing: s(0.2), autoFit: true }) : null,
  ]
}

/** nuestro isotipo × el logo del sponsor, centrados en cx */
function logos(cx: number, y: number, size: number): Layer[] {
  const gap = size * 0.55
  return [
    I('Isotipo', 'logo:team', '', cx - gap / 2 - size, y, size, size, { glow: 0.55 }),
    T('Por', undefined, '×', cx - gap / 2, y + size * 0.18, gap, 'condensada', size * 0.55, { fill: C.lilac }, 1),
    I('Logo sponsor', 'logo:sponsor', '', cx + gap / 2, y, size, size, { glow: 0.2 }),
  ]
}

function alliance(c: Ctx): Layer[] {
  const { W, H, u, fmt } = c
  const m = u * 7
  const out: Layer[] = []
  if (fmt === 'x') {
    // logos a la izquierda, textos a la derecha
    out.push(...logos(W * 0.27, H / 2 - u * 13, u * 26))
    const placed = stack(c, texts(c, W * 0.52, W * 0.48 - m, 'left', 0.85), { top: 0 })
    centerVertically(c, placed, u * 8, H - u * 14)
    out.push(...placed, ...footer({ ...c, safeBottom: 0 }, 'left'))
    return out
  }
  const top = c.safeTop + u * 14
  const head = stack(c, [T('Frase', 'kicker', '', m, 0, W - 2 * m, 'manuscrita', u * 7, { fill: C.ember, lineHeight: 1.45, autoFit: true }), T('Titular', 'title', '', m, 0, W - 2 * m, 'condensada', u * 16, { autoFit: true, glow: 0.35 })], { top })
  const headBottom = Math.max(...head.map((l) => l.y)) + u * 14
  const size = u * 30
  out.push(...head, ...logos(W / 2, headBottom + u * 4, size))
  out.push(...stack(c, texts(c, m, W - 2 * m, 'center', 1, false), { top: headBottom + size + u * 10 }), ...footer(c, 'center'))
  return out
}

function spotlight(c: Ctx): Layer[] {
  const { W, H, u, fmt } = c
  const m = u * 7
  const out: Layer[] = []
  const land = fmt === 'x'
  // tarjeta con el logo del sponsor
  const cardW = land ? W * 0.42 : W - 2 * m
  const cardH = land ? H - u * 22 : (H - c.safeTop - c.safeBottom) * 0.42
  const cardX = m
  const cardY = land ? u * 11 : c.safeTop + u * 16
  out.push(S('Tarjeta', 'rect', cardX, cardY, cardW, cardH, { fill: 'rgba(76,29,149,0.38)', stroke: 'rgba(142,68,255,0.5)', strokeWidth: 2 }))
  out.push(S('Esquinas', 'frame', cardX + u * 2, cardY + u * 2, cardW - u * 4, cardH - u * 4, { stroke: C.ember, strokeWidth: 3 }))
  const logo = Math.min(cardW, cardH) * 0.62
  out.push(I('Logo sponsor', 'logo:sponsor', '', cardX + (cardW - logo) / 2, cardY + (cardH - logo) / 2, logo, logo, { glow: 0.35 }))
  if (land) {
    const placed = stack(c, texts(c, W * 0.52, W * 0.48 - m, 'left', 0.85), { top: 0 })
    centerVertically(c, placed, u * 8, H - u * 14)
    out.push(...placed, ...footer({ ...c, safeBottom: 0 }, 'left'))
  } else out.push(...stack(c, texts(c, m, W - 2 * m, 'left', 0.95), { top: cardY + cardH + u * 7 }), ...footer(c, 'left'))
  return out
}

function band(c: Ctx): Layer[] {
  const { W, H, u, fmt } = c
  const m = u * 7
  const land = fmt === 'x'
  const out: Layer[] = []
  // franja a lo ancho, a media altura, con brillo arriba y abajo
  // en X la franja va un poco más arriba y más baja, para que los datos de abajo no pisen la firma
  const bandH = land ? H * 0.3 : u * 40
  const bandY = land ? H * 0.32 : c.safeTop + (H - c.safeTop - c.safeBottom) * 0.36
  out.push(S('Franja', 'rect', 0, bandY, W, bandH, { fill: 'rgba(116,21,193,0.45)', stroke: 'transparent', strokeWidth: 0 }))
  out.push(S('Línea arriba', 'line', 0, bandY, W, 0, { stroke: C.violetLight, strokeWidth: 3, glow: 0.8 }))
  out.push(S('Línea abajo', 'line', 0, bandY + bandH, W, 0, { stroke: C.violetLight, strokeWidth: 3, glow: 0.8 }))
  const size = bandH * 0.62
  out.push(...logos(W / 2, bandY + (bandH - size) / 2, size))
  // arriba: frase y titular; abajo: el resto
  const headBottom = bandY - u * (land ? 3 : 5)
  out.push(
    ...stack(
      c,
      [T('Frase', 'kicker', '', m, 0, W - 2 * m, 'manuscrita', u * (land ? 5.5 : 7), { fill: C.ember, lineHeight: 1.45, autoFit: true }), T('Titular', 'title', '', m, 0, W - 2 * m, 'condensada', u * (land ? 14 : 16), { autoFit: true, glow: 0.35 })],
      { bottom: headBottom },
    ),
  )
  out.push(...stack(c, texts(c, m, W - 2 * m, 'center', land ? 0.72 : 1, false), { top: bandY + bandH + u * (land ? 2.5 : 6) }), ...footer(land ? { ...c, safeBottom: 0 } : c, 'center'))
  return out
}

/** mueve un bloque de textos para centrarlo entre dos alturas */
function centerVertically(c: Ctx, ls: Layer[], from: number, to: number) {
  const top = Math.min(...ls.map((l) => l.y))
  const bottom = Math.max(...ls.map((l) => l.y)) + c.u * 6
  const dy = (from + to) / 2 - (top + bottom) / 2
  for (const l of ls) l.y += dy
}
