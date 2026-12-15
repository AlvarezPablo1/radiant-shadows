import { useEffect, useRef, useState } from 'react'
import { NEW_YEAR } from '../../../lib/season'
import { CELEBRATE_ON_ENTRY } from './celebration'
import { pick } from '../../../../shared/i18n/tr'

const RISE = 700 // el cohete sube
const FORM = 900 // las chispas viajan hasta formar las letras
const FALL = 3700 // desde acá las letras se desarman y caen
const END = 5300
const SPARK_COLORS = ['#ffc65c', '#ffe3a3', '#ffffff', '#c7a4ff', '#a970ff']

type Dot = { tx: number; ty: number; px: number; py: number; delay: number; vx: number; vy: number; color: string; tw: number; r: number; wob: number }
type Crackle = { x: number; y: number; vy: number; life: number }

/** puntos del contorno del texto, en uno o más renglones centrados (se dibuja en un lienzo aparte y se toma un punto cada `step` px del borde de las letras) */
function textPoints(lines: string[], size: number, step: number) {
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  const font = `900 ${size}px "Arial Black", "Helvetica Neue", sans-serif`
  ctx.font = font
  const lineH = size * 1.15
  c.width = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + 4
  c.height = Math.ceil(lineH * lines.length + size * 0.3)
  ctx.font = font
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  lines.forEach((l, i) => ctx.fillText(l, c.width / 2, size * 0.15 + lineH * (i + 0.5)))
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
 * dibujan el contorno de "¡FELIZ <año>!" (suelto y en arco, como un fuego de verdad); titilan, chisporrotean y después se desarman y caen. Se dibuja en un lienzo y se saca al terminar.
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
    // en celular ese espacio es muy chico: va al centro de la pantalla, con una sombra detrás para que se lea
    const mobile = W < 861
    const cx = W / 2, cy = mobile ? H * 0.45 : navBottom + Math.max(20, (kickerTop - navBottom) / 2)
    // en celular, lo más grande que entra a lo ancho; en compu, nunca más alto que el espacio libre (pantallas bajas)
    // (en celular va en dos renglones, así las letras pueden ser bastante más grandes)
    const size = Math.round(mobile ? Math.min(80, W * 0.17) : Math.max(22, Math.min(54, Math.max(30, W * 0.04), (kickerTop - navBottom) * 0.7)))
    const step = 2
    // que no quede "de imprenta": se saltean algunos puntos, se corren un poco, el texto se curva en arco y queda apenas inclinado
    // (en letras chicas, menos desorden: si no, no se leen)
    const loose = Math.min(1, size / 54)
    const pts = textPoints(mobile ? [pick('¡FELIZ', 'HAPPY'), `${NEW_YEAR}!`] : [`${pick('¡FELIZ', 'HAPPY')} ${NEW_YEAR}!`], size, step).filter(() => Math.random() > 0.3 * loose)
    const half = Math.max(1, ...pts.map(([x]) => Math.abs(x)))
    const tilt = (-3 * Math.PI) / 180
    const dots: Dot[] = pts.map(([x0, y0]) => {
      const jx = x0 + (Math.random() - 0.5) * 1.8 * loose
      const jy = y0 + (Math.random() - 0.5) * 1.8 * loose - size * 0.16 * (1 - (x0 / half) ** 2)
      const x = jx * Math.cos(tilt) - jy * Math.sin(tilt)
      const y = jx * Math.sin(tilt) + jy * Math.cos(tilt)
      return {
        tx: cx + x, ty: cy + y, px: cx, py: cy,
        delay: Math.random() * 260, vx: (Math.random() - 0.5) * 1.4, vy: -Math.random() * 1.6,
        color: Math.random() < 0.8 ? (Math.random() < 0.6 ? '#ffc65c' : '#ffe3a3') : '#ffffff',
        tw: Math.random() * Math.PI * 2, r: step * (0.3 + Math.random() * 0.3), wob: Math.random() * Math.PI * 2,
      }
    })
    // chispitas que se desprenden de las letras y caen mientras están formadas
    const crackles: Crackle[] = []
    // chispas sueltas de la explosión, que se abren en círculo
    const sparks = Array.from({ length: 46 }, (_, i) => {
      const a = (i / 46) * Math.PI * 2 + Math.random() * 0.1
      const sp = 2.4 + Math.random() * 2.6
      return { x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: SPARK_COLORS[i % SPARK_COLORS.length] }
    })

    const start = performance.now()
    let raf = 0
    // el resplandor de cada chispa (más chico en letras chicas, para que no se empasten)
    const halo = 1.4 + 1.2 * Math.min(1, size / 54)
    const dot = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha * 0.25
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r * halo, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    const frame = (now: number) => {
      const t = now - start
      ctx.clearRect(0, 0, W, H)
      // en celular, sombra suave detrás del saludo (aparece con la explosión y se va con las letras)
      if (mobile && t > RISE) {
        const shade = Math.min(1, (t - RISE) / 400) * Math.max(0, t > FALL ? 1 - (t - FALL) / (END - FALL) : 1)
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.7)
        g.addColorStop(0, `rgba(0,0,16,${0.96 * shade})`)
        g.addColorStop(0.6, `rgba(0,0,16,${0.88 * shade})`)
        g.addColorStop(1, 'rgba(0,0,16,0)')
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.fillRect(0, cy - W * 0.7, W, W * 1.4)
      }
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
        // las letras: las chispas viajan desde la explosión dejando estela, titilan, tiemblan y al final caen
        const fade = Math.max(0, t > FALL ? 1 - (t - FALL) / (END - FALL) : 1)
        for (const d of dots) {
          if (t > FALL) {
            d.vy += 0.06
            d.tx += d.vx
            d.ty += d.vy
          }
          const p = easeOut((b - d.delay) / FORM)
          if (p <= 0) continue
          d.wob += 0.09
          d.tw += 0.16 + Math.random() * 0.08
          const x = cx + (d.tx - cx) * p + Math.sin(d.wob) * 0.7 * loose
          const y = cy + (d.ty - cy) * p + Math.cos(d.wob * 1.3) * 0.7 * loose
          // estela mientras viaja
          if (p < 0.98) {
            ctx.globalAlpha = 0.35 * fade
            ctx.strokeStyle = d.color
            ctx.lineWidth = d.r
            ctx.beginPath()
            ctx.moveTo(d.px, d.py)
            ctx.lineTo(x, y)
            ctx.stroke()
          }
          d.px = x
          d.py = y
          // cada tanto una chispa destella más fuerte
          const flare = Math.random() < 0.004 ? 2.2 : 1
          const twinkle = 0.55 + Math.sin(d.tw) * 0.45
          dot(x, y, d.r * flare, d.color, fade * twinkle)
          if (p > 0.98 && t < FALL && Math.random() < 0.0025) crackles.push({ x, y, vy: 0.3, life: 1 })
        }
        for (const c of crackles) {
          c.vy += 0.05
          c.y += c.vy
          c.life -= 0.02
          if (c.life > 0) dot(c.x, c.y, 0.8, '#ffe3a3', c.life * fade)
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
        {pick('¡Felices', 'Happy')} {NEW_YEAR}!
      </p>
    </>
  )
}
