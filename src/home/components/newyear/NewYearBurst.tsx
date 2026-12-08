import { useEffect, useRef, useState } from 'react'
import { NEW_YEAR } from '../../lib/season'
import { CELEBRATE_ON_ENTRY } from './Confetti'

const RISE = 700 // el cohete sube
const FORM = 900 // las chispas viajan hasta formar las letras
const FALL = 3700 // desde acá las letras se desarman y caen
const END = 5300
const SPARK_COLORS = ['#ffc65c', '#ffe3a3', '#ffffff', '#c7a4ff', '#a970ff']

type Dot = { x: number; y: number; tx: number; ty: number; delay: number; vx: number; vy: number; color: string; tw: number }

/** puntos del contorno del texto (se dibuja en un lienzo aparte y se toma un punto cada `step` px del borde de las letras) */
function textPoints(text: string, size: number, step: number) {
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  const font = `900 ${size}px "Arial Black", "Helvetica Neue", sans-serif`
  ctx.font = font
  c.width = Math.ceil(ctx.measureText(text).width) + 4
  c.height = Math.ceil(size * 1.3)
  ctx.font = font
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 2, c.height / 2)
  const { data } = ctx.getImageData(0, 0, c.width, c.height)
  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < c.width && y < c.height && data[(y * c.width + x) * 4 + 3] > 140
  // sólo el contorno: puntos pintados que tienen al lado (a un paso) uno sin pintar
  const pts: [number, number][] = []
  for (let y = 0; y < c.height; y += step)
    for (let x = 0; x < c.width; x += step)
      if (filled(x, y) && (!filled(x - step, y) || !filled(x + step, y) || !filled(x, y - step) || !filled(x, y + step))) pts.push([x - c.width / 2, y - c.height / 2])
  return pts
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)

/**
 * Saludo de año nuevo al entrar (junto con el confeti), como un fuego artificial: sube un cohete, explota y las chispas
 * dibujan el contorno de "¡FELICES <año>!"; titilan unos segundos y después se desarman y caen. Se dibuja en un lienzo y se saca al terminar.
 */
export function NewYearBurst({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)
  const show = CELEBRATE_ON_ENTRY && ready && !done

  useEffect(() => {
    if (!show) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const W = window.innerWidth, H = window.innerHeight
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)

    // dónde explota: en el medio del espacio libre entre el nav y el título (con su línea de arriba, "ESPORTS · VALORANT")
    const navBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 100
    const kickerTop = document.querySelector('main h1')?.previousElementSibling?.getBoundingClientRect().top ?? H * 0.4
    const cx = W / 2, cy = navBottom + Math.max(20, (kickerTop - navBottom) / 2)
    // en celular un poco más grande que la proporción, para que el contorno se distinga (sin pasarse del ancho)
    // y nunca más alto que el espacio libre (pantallas bajas)
    const size = Math.round(Math.max(22, Math.min(54, Math.max(30, W * 0.04), W * 0.082, (kickerTop - navBottom) * 0.7)))
    const step = 2
    const dots: Dot[] = textPoints(`¡FELIZ ${NEW_YEAR}!`, size, step).map(([x, y]) => ({
      x: cx, y: cy, tx: cx + x, ty: cy + y,
      delay: Math.random() * 220, vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 1.5,
      color: Math.random() < 0.8 ? (Math.random() < 0.6 ? '#ffc65c' : '#ffe3a3') : '#ffffff',
      tw: Math.random() * Math.PI * 2,
    }))
    // chispas sueltas de la explosión, que se abren en círculo
    const sparks = Array.from({ length: 46 }, (_, i) => {
      const a = (i / 46) * Math.PI * 2 + Math.random() * 0.1
      const sp = 2.4 + Math.random() * 2.6
      return { x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: SPARK_COLORS[i % SPARK_COLORS.length] }
    })

    const start = performance.now()
    let raf = 0
    const dot = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha * 0.25
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r * 2.6, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    const frame = (now: number) => {
      const t = now - start
      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'

      if (t < RISE) {
        // el cohete con su estela
        const p = easeOut(t / RISE)
        const y = H + 20 - (H + 20 - cy) * p
        const g = ctx.createLinearGradient(cx, y, cx, y + 60)
        g.addColorStop(0, 'rgba(255,227,163,0.9)')
        g.addColorStop(1, 'rgba(255,198,92,0)')
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.fillRect(cx - 1.2, y, 2.4, 60)
        dot(cx, y, 2.2, '#fff3d6', 1)
      } else {
        const b = t - RISE
        // destello de la explosión
        if (b < 260) dot(cx, cy, 10 * (1 - b / 260) + 2, '#fff3d6', 1 - b / 260)
        for (const s of sparks) {
          s.x += s.vx
          s.y += s.vy
          s.vx *= 0.97
          s.vy = s.vy * 0.97 + 0.05
          const a = 1 - b / 1500
          if (a > 0) dot(s.x, s.y, 1.5, s.color, a)
        }
        // las letras: viajan desde la explosión, titilan y al final caen
        const fade = t > FALL ? 1 - (t - FALL) / (END - FALL) : 1
        for (const d of dots) {
          if (t > FALL) {
            d.vy += 0.06
            d.tx += d.vx
            d.ty += d.vy
          }
          const p = easeOut((b - d.delay) / FORM)
          const x = cx + (d.tx - cx) * p
          const y = cy + (d.ty - cy) * p
          d.tw += 0.18
          const twinkle = 0.65 + Math.sin(d.tw) * 0.35
          if (p > 0) dot(x, y, step * 0.42, d.color, Math.max(0, fade) * twinkle)
        }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      if (t < END) raf = requestAnimationFrame(frame)
      else setDone(true)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [show])

  if (!show) return null
  return (
    <>
      <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 size-full" />
      <p role="status" className="sr-only">
        ¡Felices {NEW_YEAR}!
      </p>
    </>
  )
}
