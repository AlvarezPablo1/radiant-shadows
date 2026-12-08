import { removeBackground, trimTransparent } from './cutout'

/*
 * Quitar el fondo de un logo: los logos casi siempre vienen sobre un fondo liso (blanco, negro o de un color),
 * así que se borra ese color desde los bordes hacia adentro (sin tocar lo de adentro del logo, como letras blancas).
 * Si el fondo no es liso (una foto), se usa la herramienta de las fotos. Al final se recortan los bordes vacíos,
 * así todos los logos quedan "justos" y se ven del mismo tamaño en la web.
 */

const TOLERANCE = 46
const dist = (d: Uint8ClampedArray, i: number, c: number[]) => Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2])

/** el color más repetido en el borde de la imagen y qué parte del borde ocupa */
function borderColor(d: Uint8ClampedArray, w: number, h: number) {
  const border: number[] = []
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) border.push(y * w, y * w + w - 1)
  const buckets = new Map<string, { n: number; c: number[] }>()
  for (const p of border) {
    const i = p * 4
    const key = [d[i] >> 4, d[i + 1] >> 4, d[i + 2] >> 4].join()
    const b = buckets.get(key) ?? { n: 0, c: [d[i], d[i + 1], d[i + 2]] }
    b.n++
    buckets.set(key, b)
  }
  const top = [...buckets.values()].sort((a, b) => b.n - a.n)[0]
  const share = border.filter((p) => dist(d, p * 4, top.c) < TOLERANCE).length / border.length
  const transparent = border.filter((p) => d[p * 4 + 3] < 20).length / border.length
  return { color: top.c, share, transparent, border }
}

/** borra el fondo liso desde los bordes (relleno por vecinos) y suaviza el contorno */
function floodClear(d: Uint8ClampedArray, w: number, h: number, color: number[], border: number[]) {
  const cleared = new Uint8Array(w * h)
  const stack = border.filter((p) => dist(d, p * 4, color) < TOLERANCE)
  for (const p of stack) cleared[p] = 1
  while (stack.length) {
    const p = stack.pop()!
    const x = p % w
    for (const q of [p - w, p + w, x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1]) {
      if (q < 0 || q >= w * h || cleared[q] || dist(d, q * 4, color) >= TOLERANCE) continue
      cleared[q] = 1
      stack.push(q)
    }
  }
  for (let p = 0; p < w * h; p++) {
    if (cleared[p]) {
      d[p * 4 + 3] = 0
      continue
    }
    // el borde del logo que toca el fondo queda semitransparente según cuánto se parece al fondo (sin serrucho)
    const x = p % w
    const nearBg = (p >= w && cleared[p - w]) || (p < w * (h - 1) && cleared[p + w]) || (x > 0 && cleared[p - 1]) || (x < w - 1 && cleared[p + 1])
    if (nearBg) d[p * 4 + 3] = Math.min(d[p * 4 + 3], Math.round(Math.min(1, (dist(d, p * 4, color) - TOLERANCE) / TOLERANCE + 0.35) * 255))
  }
}

/** Devuelve el logo sin fondo (PNG transparente) y recortado justo al dibujo */
export async function removeLogoBackground(source: Blob, name: string, onProgress?: (text: string) => void): Promise<File> {
  onProgress?.('Quitando el fondo…')
  const img = await createImageBitmap(source)
  const scale = Math.min(1, 1200 / Math.max(img.width, img.height))
  const c = new OffscreenCanvas(Math.round(img.width * scale), Math.round(img.height * scale))
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0, c.width, c.height)
  const data = ctx.getImageData(0, 0, c.width, c.height)
  const { color, share, transparent, border } = borderColor(data.data, c.width, c.height)
  const base = name.replace(/\.[a-z0-9]+$/i, '')

  // fondo que no es liso (una foto): la herramienta de las fotos
  if (transparent < 0.6 && share < 0.55) return removeBackground(source, name, onProgress)

  if (transparent < 0.6) {
    floodClear(data.data, c.width, c.height, color, border)
    ctx.putImageData(data, 0, 0)
  }
  const png = await trimTransparent(await c.convertToBlob({ type: 'image/png' }))
  return new File([png], `${base}-sin-fondo.png`, { type: 'image/png' })
}
