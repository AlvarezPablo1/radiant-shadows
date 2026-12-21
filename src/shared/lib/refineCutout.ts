import { bleed, distanceInside, keepBody, nearOpen, seed, softenAlpha, touches, touchesOutside } from './cutoutMask'

/**
 * Limpia el borde de una foto recortada (con transparencia), en el lugar:
 *  - borra los pedacitos sueltos de fondo que quedan separados de la persona;
 *  - saca el halo: en una franja del borde compara cada punto con el color del fondo de esa zona y con el de la persona
 *    (pelo, piel, remera) y le da transparencia según a cuál se parece. Así se van los restos de pared entre los rulos
 *    y la aureola clara, sin comerse la persona;
 *  - el borde queda suave (sin serrucho) y con el color de adentro, no el del fondo viejo.
 * El halo sólo se saca con `original` (la foto antes de recortar): ahí el color del fondo se conoce (lo que la IA marcó como fondo).
 * Sin ella (una foto ya recortada) sólo se borran los pedacitos sueltos y se suaviza el borde: adivinar la pared come piel.
 */
export function refineCutout(img: ImageData, original?: ImageData) {
  const { width: W, height: H, data: px } = img
  const N = W * H
  const k = Math.max(W, H) / 1000
  const band = Math.max(6, Math.round(30 * k))
  const src = original?.data ?? px

  const inside = new Uint8Array(N)
  for (let i = 0; i < N; i++) inside[i] = px[i * 4 + 3] >= 128 ? 1 : 0
  keepBody(inside, W, H)
  const dist = distanceInside(inside, W, H)
  const zone: number[] = []
  for (let i = 0; i < N; i++) if (inside[i] && dist[i] <= band) zone.push(i)

  // color de la persona en cada zona (F): el de adentro, corrido hacia el borde
  const F = new Float32Array(N * 3)
  const hasF = new Uint8Array(N)
  for (let i = 0; i < N; i++) if (inside[i] && dist[i] > band) seed(F, hasF, i, px)
  bleed(F, hasF, zone, W, H, band + 2)

  // distancia de cada punto al color del fondo
  let bgDist: (i: number) => number
  if (original) {
    // con la foto original el fondo se conoce: lo que la IA dejó afuera, pegado al borde, corrido hacia adentro
    const B = new Float32Array(N * 3)
    const hasB = new Uint8Array(N)
    for (let i = 0; i < N; i++) if (!inside[i] && px[i * 4 + 3] < 40 && touches(inside, i, W, H, 2)) seed(B, hasB, i, original.data)
    bleed(B, hasB, zone, W, H, band + 2, (i) => !!inside[i] || touches(inside, i, W, H, 2))
    bgDist = (i) => (hasB[i] ? Math.hypot(src[i * 4] - B[i * 3], src[i * 4 + 1] - B[i * 3 + 1], src[i * 4 + 2] - B[i * 3 + 2]) : 999)
  } else {
    // sin la original no se adivina la pared: muchas veces tiene el mismo color que la piel y se come la cara.
    // Sólo se borran los pedacitos sueltos y se suaviza el borde
    bgDist = () => 999
  }

  // cuánto de persona es cada punto de la franja: fondo si se parece al fondo (y más que a la persona)
  const alpha = new Float32Array(N).fill(1)
  const dB = new Float32Array(N).fill(999)
  for (const i of zone) {
    const b = bgDist(i)
    dB[i] = b
    const fd = hasF[i] ? Math.hypot(src[i * 4] - F[i * 3], src[i * 4 + 1] - F[i * 3 + 1], src[i * 4 + 2] - F[i * 3 + 2]) : 999
    // tiene que parecerse más al fondo que a la persona de esa zona (piel, pelo, remera)
    if (fd < b) continue
    alpha[i] = Math.min(1, Math.max(0, (b - 26) / 26))
  }

  // se borra el fondo conectado con el afuera, y los huecos encerrados (entre rulos, detrás de los lentes)
  // sólo si son claramente pared: así no aparecen agujeros en la cara, la mano o la remera
  const open = new Uint8Array(N)
  const queue: number[] = []
  for (const i of zone)
    if (alpha[i] < 0.5 && (touchesOutside(inside, i, W, H) || dB[i] < 20)) {
      open[i] = 1
      queue.push(i)
    }
  while (queue.length) {
    const p = queue.pop()!
    const x = p % W
    for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W])
      if (q >= 0 && q < N && !open[q] && inside[q] && dist[q] <= band && alpha[q] < 0.5) {
        open[q] = 1
        queue.push(q)
      }
  }
  // un poco de transición alrededor de lo borrado (para que no quede serrucho)
  for (const i of zone) if (alpha[i] < 1 && !open[i] && !nearOpen(open, i, W, H)) alpha[i] = 1

  for (const i of zone) {
    const a = alpha[i]
    if (a >= 1) continue
    const o = i * 4
    // en el borde semitransparente el color es el de la persona (sin la mezcla con la pared)
    if (hasF[i]) for (let c = 0; c < 3; c++) px[o + c] = Math.round(src[o + c] * a + F[i * 3 + c] * (1 - a))
    px[o + 3] = Math.round(px[o + 3] * a)
  }
  // lo semitransparente pegado al cuerpo se queda (pelitos finos de un buen recorte); lo que está lejos es fondo suelto
  const out = new Uint8Array(N)
  for (let i = 0; i < N; i++) out[i] = inside[i] ? 0 : 1
  const away = distanceInside(out, W, H)
  for (let i = 0; i < N; i++) if (!inside[i] && away[i] > band * 0.6) px[i * 4 + 3] = 0

  // lo que quedó suelto después de sacar el fondo, y un borde suave
  for (let i = 0; i < N; i++) inside[i] = px[i * 4 + 3] >= 128 ? 1 : 0
  keepBody(inside, W, H)
  for (let i = 0; i < N; i++) if (!inside[i] && px[i * 4 + 3] >= 128) px[i * 4 + 3] = 0
  softenAlpha(px, W, H)
  return img
}

/** ¿la imagen ya viene recortada? (buena parte del borde es transparente) */
export function hasTransparentEdge(img: ImageData) {
  const { width: W, height: H, data: px } = img
  let clear = 0,
    total = 0
  const at = (x: number, y: number) => {
    total++
    if (px[(y * W + x) * 4 + 3] < 128) clear++
  }
  for (let x = 0; x < W; x += 3) {
    at(x, 0)
    at(x, H - 1)
  }
  for (let y = 0; y < H; y += 3) {
    at(0, y)
    at(W - 1, y)
  }
  return clear / total > 0.25
}

async function pixels(blob: Blob, w?: number, h?: number) {
  const bmp = await createImageBitmap(blob)
  const c = new OffscreenCanvas(w ?? bmp.width, h ?? bmp.height)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(bmp, 0, 0, c.width, c.height)
  return { c, ctx, data: ctx.getImageData(0, 0, c.width, c.height) }
}

/** ¿la foto ya está recortada (sin fondo)? */
export async function isCutout(blob: Blob) {
  return hasTransparentEdge((await pixels(blob)).data)
}

/** Limpia el borde de un recorte (PNG). Con la foto original al lado, el fondo se conoce y queda todavía mejor. */
export async function refineCutoutBlob(cut: Blob, original?: Blob): Promise<Blob> {
  const { c, ctx, data } = await pixels(cut)
  const orig = original ? (await pixels(original, c.width, c.height)).data : undefined
  ctx.putImageData(refineCutout(data, orig), 0, 0)
  return c.convertToBlob({ type: 'image/png' })
}
