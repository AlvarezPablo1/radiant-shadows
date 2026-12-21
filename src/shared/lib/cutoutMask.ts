/** Ayudantes de máscara para refineCutout: colores que se corren, partes sueltas, distancia al borde y borde suave */

export function nearOpen(open: Uint8Array, i: number, W: number, H: number) {
  return touches(open, i, W, H, 1)
}

export function seed(col: Float32Array, has: Uint8Array, i: number, data: Uint8ClampedArray) {
  has[i] = 1
  col[i * 3] = data[i * 4]
  col[i * 3 + 1] = data[i * 4 + 1]
  col[i * 3 + 2] = data[i * 4 + 2]
}

export function touchesOutside(inside: Uint8Array, i: number, W: number, H: number) {
  const x = i % W
  return x === 0 || x === W - 1 || i < W || i >= W * (H - 1) || !inside[i - 1] || !inside[i + 1] || !inside[i - W] || !inside[i + W]
}

export function touches(mask: Uint8Array, i: number, W: number, H: number, r: number) {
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
export function bleed(col: Float32Array, has: Uint8Array, zone: number[], W: number, H: number, passes: number, allow?: (i: number) => boolean) {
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
export function keepBody(inside: Uint8Array, W: number, H: number) {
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
export function distanceInside(inside: Uint8Array, W: number, H: number) {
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

/** suaviza el borde en serrucho (promedio 3×3 del alfa donde salta de golpe) */
export function softenAlpha(px: Uint8ClampedArray, W: number, H: number) {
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
      // sólo los saltos bruscos (serrucho); un borde que ya es suave se deja como está
      if (mx - mn > 180) px[i * 4 + 3] = Math.round(s / 9)
    }
}
