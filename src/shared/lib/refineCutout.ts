/**
 * Limpia el borde de una foto recortada (con transparencia), en el lugar:
 *  - borra los pedacitos sueltos de fondo que quedan separados de la persona;
 *  - saca el halo: en una franja del borde compara cada punto con el color del fondo de esa zona y con el de la persona
 *    (pelo, piel, remera) y le da transparencia según a cuál se parece. Así se van los restos de pared entre los rulos
 *    y la aureola clara, sin comerse la persona;
 *  - el borde queda suave (sin serrucho) y con el color de adentro, no el del fondo viejo.
 * Con `original` (la foto antes de recortar) el color del fondo se toma de lo que la IA marcó como fondo;
 * sin ella (una foto ya recortada), del anillo de afuera del recorte, que en los halos es justo el fondo viejo.
 */
export function refineCutout(img: ImageData, original?: ImageData) {
  const { width: W, height: H, data: px } = img
  const N = W * H
  const k = Math.max(W, H) / 1000
  const band = Math.max(5, Math.round(22 * k))

  const inside = new Uint8Array(N)
  for (let i = 0; i < N; i++) inside[i] = px[i * 4 + 3] >= 128 ? 1 : 0
  keepBody(inside, W, H)
  const dist = distanceInside(inside, W, H)

  // franja del borde (donde puede haber halo) y los colores de fondo (B) y de la persona (F) de cada zona
  const zone: number[] = []
  for (let i = 0; i < N; i++) if (inside[i] && dist[i] <= band) zone.push(i)
  const F = new Float32Array(N * 3)
  const hasF = new Uint8Array(N)
  for (let i = 0; i < N; i++) if (inside[i] && dist[i] > band) seed(F, hasF, i, px)
  const B = new Float32Array(N * 3)
  const hasB = new Uint8Array(N)
  if (original) {
    // fondo real: lo que quedó afuera del recorte, pegado al borde
    for (let i = 0; i < N; i++) if (!inside[i] && px[i * 4 + 3] < 40 && touches(inside, i, W, H, 2)) seed(B, hasB, i, original.data)
  } else for (let i = 0; i < N; i++) if (inside[i] && dist[i] <= 1.5) seed(B, hasB, i, px)
  const near = (i: number) => !!inside[i] || touches(inside, i, W, H, 2)
  bleed(F, hasF, zone, W, H, band + 2)
  bleed(B, hasB, zone, W, H, band + 2, near)

  const src = original?.data ?? px
  // cuánto de persona es cada punto de la franja (1 = persona, 0 = fondo)
  const alpha = new Float32Array(N).fill(1)
  for (const i of zone) {
    if (!hasF[i] || !hasB[i]) continue
    const o = i * 4
    const v = [F[i * 3] - B[i * 3], F[i * 3 + 1] - B[i * 3 + 1], F[i * 3 + 2] - B[i * 3 + 2]]
    const vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2]
    // si fondo y persona son del mismo color no se puede saber: se deja como está
    if (vv < 45 * 45) continue
    const p = (src[o] - B[i * 3]) * v[0] + (src[o + 1] - B[i * 3 + 1]) * v[1] + (src[o + 2] - B[i * 3 + 2]) * v[2]
    alpha[i] = Math.min(1, Math.max(0, (p / vv - 0.15) / 0.7))
  }
  // sólo se vuelve fondo lo que está conectado con el afuera: nada de agujeros en la cara, la mano o la remera
  const open = new Uint8Array(N)
  const queue: number[] = []
  for (const i of zone) if (alpha[i] < 0.5 && touchesOutside(inside, i, W, H)) {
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
  for (const i of zone) {
    const o = i * 4
    // los puntos "de fondo" encerrados vuelven a ser persona; los de alrededor de un hueco abierto mantienen su mezcla
    const a = alpha[i] < 0.5 && !open[i] ? 1 : alpha[i]
    if (hasF[i]) {
      // el color del borde, de adentro (cuanto menos persona es el punto, más color de adentro lleva)
      const w = Math.max(1 - a, 0.6 * (1 - dist[i] / band))
      for (let c = 0; c < 3; c++) px[o + c] = Math.round(src[o + c] * (1 - w) + F[i * 3 + c] * w)
    }
    px[o + 3] = Math.round(px[o + 3] * a)
  }
  for (let i = 0; i < N; i++) if (!inside[i]) px[i * 4 + 3] = 0

  // lo que quedó suelto después de sacar el halo, y un borde suave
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

function seed(col: Float32Array, has: Uint8Array, i: number, data: Uint8ClampedArray) {
  has[i] = 1
  col[i * 3] = data[i * 4]
  col[i * 3 + 1] = data[i * 4 + 1]
  col[i * 3 + 2] = data[i * 4 + 2]
}

function touchesOutside(inside: Uint8Array, i: number, W: number, H: number) {
  const x = i % W
  return x === 0 || x === W - 1 || i < W || i >= W * (H - 1) || !inside[i - 1] || !inside[i + 1] || !inside[i - W] || !inside[i + W]
}

function touches(mask: Uint8Array, i: number, W: number, H: number, r: number) {
  const x = i % W,
    y = (i / W) | 0
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      const xx = x + dx,
        yy = y + dy
      if (xx >= 0 && yy >= 0 && xx < W && yy < H && mask[yy * W + xx]) return true
    }
  return false
}

/** corre los colores conocidos a los vecinos de la zona (promedio), `passes` veces */
function bleed(col: Float32Array, has: Uint8Array, zone: number[], W: number, H: number, passes: number, allow?: (i: number) => boolean) {
  // también puede crecer desde afuera de la zona (el fondo viene de afuera): se suma el anillo alrededor
  let todo = zone.filter((i) => !has[i])
  for (let p = 0; p < passes && todo.length; p++) {
    const done: number[] = []
    for (const i of todo) {
      const x = i % W,
        y = (i / W) | 0
      let r = 0,
        g = 0,
        b = 0,
        n = 0
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx,
            yy = y + dy
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue
          const j = yy * W + xx
          if (has[j] !== 1 || (allow && !allow(j))) continue
          r += col[j * 3]
          g += col[j * 3 + 1]
          b += col[j * 3 + 2]
          n++
        }
      if (!n) continue
      col[i * 3] = r / n
      col[i * 3 + 1] = g / n
      col[i * 3 + 2] = b / n
      done.push(i)
    }
    for (const i of done) has[i] = 1
    todo = todo.filter((i) => !has[i])
  }
}

/** deja sólo las partes sólidas grandes (la persona); las chicas y sueltas son fondo que quedó */
function keepBody(inside: Uint8Array, W: number, H: number) {
  const N = W * H
  const comp = new Int32Array(N).fill(-1)
  const sizes: number[] = []
  const queue = new Int32Array(N)
  for (let s = 0; s < N; s++) {
    if (!inside[s] || comp[s] >= 0) continue
    const id = sizes.length
    let head = 0,
      tail = 0
    queue[tail++] = s
    comp[s] = id
    while (head < tail) {
      const p = queue[head++]
      const x = p % W
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W])
        if (q >= 0 && q < N && inside[q] && comp[q] < 0) {
          comp[q] = id
          queue[tail++] = q
        }
    }
    sizes.push(tail)
  }
  if (!sizes.length) return
  const min = Math.max(...sizes) * 0.04
  for (let i = 0; i < N; i++) if (inside[i] && sizes[comp[i]] < min) inside[i] = 0
}

/** distancia (en px) de cada punto de adentro hasta el borde */
function distanceInside(inside: Uint8Array, W: number, H: number) {
  const N = W * H
  const d = new Float32Array(N)
  for (let i = 0; i < N; i++) d[i] = inside[i] ? 1e6 : 0
  const S = Math.SQRT2
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x])
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + S, at(x + 1, y - 1) + S)
    }
  for (let y = H - 1; y >= 0; y--)
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x
      if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + S, at(x - 1, y + 1) + S)
    }
  return d
}

/** suaviza el borde (promedio 3×3 del alfa sólo donde cambia) */
function softenAlpha(px: Uint8ClampedArray, W: number, H: number) {
  const a = new Uint8ClampedArray(W * H)
  for (let i = 0; i < W * H; i++) a[i] = px[i * 4 + 3]
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      let s = 0,
        mn = 255,
        mx = 0
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const v = a[i + dy * W + dx]
          s += v
          if (v < mn) mn = v
          if (v > mx) mx = v
        }
      if (mx !== mn) px[i * 4 + 3] = Math.round(s / 9)
    }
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
